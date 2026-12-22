import { Offer } from "../../models/offer_schema/offer_schema.js";
import { offerRepository } from "./offer_repository.js";
import { restaurantRepository } from "../restaurant/restaurant_repository.js";
import { itemRepository } from "../item/item_repository.js";
import { AppError } from "../../utils/AppError.js";
import { assertValidObjectId } from "../../utils/validateObjectId.js";
import { toMinorUnits, checkedUnits } from "../../utils/money.js";

const fields = ["title", "image", "discountType", "discountValue", "itemIds", "startsAt", "endsAt", "isActive"];

const requireRestaurant = async (restaurantId) => {
  assertValidObjectId(restaurantId, "restaurant id");
  if (!(await restaurantRepository.existsActive(restaurantId))) throw new AppError("Restaurant not found", 404);
};

const validateOffer = async (restaurantId, data) => {
  if (!data.title || typeof data.title.ar !== "string" || !data.title.ar.trim() ||
      typeof data.title.en !== "string" || !data.title.en.trim()) {
    throw new AppError("Arabic and English titles are required", 400);
  }
  const value = data.discountValue;
  if (!["percentage", "fixed"].includes(data.discountType) || typeof value !== "number" ||
      !Number.isFinite(value) || value < 0.01 || !Number.isSafeInteger(Math.round(value * 100)) ||
      Math.abs(value * 100 - Math.round(value * 100)) > 0.000001 ||
      (data.discountType === "percentage" && value > 100)) {
    throw new AppError("Invalid discount type or value", 400);
  }
  const start = new Date(data.startsAt);
  const end = new Date(data.endsAt);
  if (!data.startsAt || !data.endsAt || !Number.isFinite(start.getTime()) ||
      !Number.isFinite(end.getTime()) || start >= end) {
    throw new AppError("Valid startsAt and endsAt are required, with endsAt after startsAt", 400);
  }
  if (data.isActive !== undefined && typeof data.isActive !== "boolean") {
    throw new AppError("isActive must be a boolean", 400);
  }
  if (data.image !== undefined && typeof data.image !== "string") throw new AppError("Invalid image", 400);
  const itemIds = data.itemIds === undefined ? [] : data.itemIds;
  if (!Array.isArray(itemIds)) throw new AppError("itemIds must be an array", 400);
  for (const id of itemIds) assertValidObjectId(id, "item id");
  const uniqueIds = [...new Set(itemIds.map((id) => String(id).toLowerCase()))];
  if (uniqueIds.length) {
    const items = await itemRepository.findAll({ restaurantId, _id: { $in: uniqueIds } }, { select: "_id" });
    if (items.length !== uniqueIds.length) throw new AppError("Some items do not belong to this restaurant", 400);
  }
  return {
    title: { ar: data.title.ar.trim(), en: data.title.en.trim() },
    image: data.image,
    discountType: data.discountType,
    discountValue: value,
    itemIds: uniqueIds,
    startsAt: start,
    endsAt: end,
    isActive: data.isActive ?? true,
  };
};

const pickFields = (body) => Object.fromEntries(
  fields.filter((key) => body?.[key] !== undefined).map((key) => [key, body[key]])
);

export const listActiveOffers = async () => await offerRepository.findActive();

export const listRestaurantOffers = async (restaurantId) => {
  await requireRestaurant(restaurantId);
  return await offerRepository.findAll({ restaurantId }, { sort: { createdAt: -1 } });
};

export const createOffer = async (restaurantId, body) => {
  await requireRestaurant(restaurantId);
  const data = await validateOffer(restaurantId, pickFields(body));
  return await offerRepository.create({ restaurantId, ...data });
};

export const updateOffer = async (restaurantId, id, body) => {
  await requireRestaurant(restaurantId);
  assertValidObjectId(id, "offer id");
  const current = await offerRepository.findOne({ _id: id, restaurantId });
  if (!current) throw new AppError("Offer not found", 404);
  const changes = pickFields(body);
  const data = await validateOffer(restaurantId, {
    ...pickFields(current),
    ...changes,
    title: changes.title ? { ...current.title, ...changes.title } : current.title,
  });
  const updated = await Offer.findOneAndUpdate({ _id: id, restaurantId }, { $set: data }, {
    new: true, runValidators: true,
  });
  if (!updated) throw new AppError("Offer not found", 404);
  return updated;
};

export const deleteOffer = async (restaurantId, id) => {
  await requireRestaurant(restaurantId);
  assertValidObjectId(id, "offer id");
  const deleted = await Offer.findOneAndDelete({ _id: id, restaurantId });
  if (!deleted) throw new AppError("Offer not found", 404);
};

// Offers supplied here have already been filtered to the restaurant and active time window.
export const applyOffers = (items, offers) => {
  let discountUnits = 0;
  const discountedItems = items.map((item) => {
    const priceUnits = toMinorUnits(item.price);
    let bestUnits = 0;
    let bestId;
    for (const offer of offers) {
      if (offer.itemIds?.length && !offer.itemIds.some((id) => String(id) === String(item.itemId))) continue;
      let amount;
      if (offer.discountType === "percentage") {
        const rate = toMinorUnits(offer.discountValue);
        if (rate > 10000) throw new AppError("Invalid offer discount", 500);
        amount = Number((BigInt(priceUnits) * BigInt(rate) + 5000n) / 10000n);
      } else if (offer.discountType === "fixed") {
        amount = toMinorUnits(offer.discountValue);
      } else {
        continue;
      }
      amount = Math.min(priceUnits, amount);
      if (amount > bestUnits || (amount > 0 && amount === bestUnits && String(offer._id) < String(bestId))) {
        bestUnits = amount;
        bestId = offer._id;
      }
    }
    discountUnits = checkedUnits(discountUnits + checkedUnits(bestUnits * item.quantity));
    return {
      ...item,
      discountPerUnit: bestUnits / 100,
      finalPrice: (priceUnits - bestUnits) / 100,
      ...(bestId ? { offerId: bestId } : {}),
    };
  });
  return { items: discountedItems, discountTotal: discountUnits / 100 };
};

export const addMenuPrices = (menuItems, offers) => menuItems.map((item) => {
  const matching = offers.filter((offer) => String(offer.restaurantId) === String(item.restaurantId));
  const quote = (price) => {
    if (typeof price !== "number") return {};
    const { items: [line] } = applyOffers([{ itemId: item._id, price, quantity: 1 }], matching);
    return { discount: line.discountPerUnit, finalPrice: line.finalPrice, ...(line.offerId ? { offerId: line.offerId } : {}) };
  };
  return {
    ...item,
    ...quote(item.price),
    ...(item.variants ? { variants: item.variants.map((variant) => ({ ...variant, ...quote(variant.price) })) } : {}),
  };
});
