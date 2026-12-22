import { itemRepository } from "./item_repository.js";
import { categoryRepository } from "../category/category_repository.js";
import { restaurantRepository } from "../restaurant/restaurant_repository.js";
import { AppError } from "../../utils/AppError.js";
import { assertValidObjectId } from "../../utils/validateObjectId.js";
import { offerRepository } from "../offer/offer_repository.js";
import { addMenuPrices } from "../offer/offer_service.js";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parseBooleanQuery = (value, fieldName) => {
  if (value === undefined) return undefined;
  if (value === true || value === "true") return true;
  if (value === false || value === "false") return false;
  throw new AppError(`Invalid boolean value for ${fieldName}`, 400);
};

export const getAllItems = async ({
  restaurantId,
  categoryId,
  isAvailable,
  isFeatured,
  search,
} = {}) => {
  const filter = {};

  if (restaurantId) {
    assertValidObjectId(restaurantId, "restaurant id");

    const restaurantExists = await restaurantRepository.existsActive(restaurantId);
    if (!restaurantExists) {
      throw new AppError("Restaurant not found", 404);
    }

    filter.restaurantId = restaurantId;
  }

  if (categoryId) {
    assertValidObjectId(categoryId, "category id");

    const categoryExists = await categoryRepository.existsActive(
      categoryId,
      restaurantId
    );
    if (!categoryExists) {
      throw new AppError("Category not found", 404);
    }

    filter.categoryId = categoryId;
  }

  const parsedAvailable = parseBooleanQuery(isAvailable, "isAvailable");
  if (parsedAvailable !== undefined) {
    filter.isAvailable = parsedAvailable;
  }

  const parsedFeatured = parseBooleanQuery(isFeatured, "isFeatured");
  if (parsedFeatured !== undefined) {
    filter.isFeatured = parsedFeatured;
  }

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    filter.$or = [
      { "name.ar": regex },
      { "name.en": regex },
      { "description.ar": regex },
      { "description.en": regex },
    ];
  }

  const items = await itemRepository.findItems(filter);
  if (!items.length) return items;
  const offers = await offerRepository.findActive(restaurantId);
  return addMenuPrices(items, offers);
};

export const getItemById = async (id, restaurantId) => {
  assertValidObjectId(id, "item id");

  if (restaurantId) {
    assertValidObjectId(restaurantId, "restaurant id");
  }

  const item = await itemRepository.findItemById(id, restaurantId);

  if (!item) {
    throw new AppError("Item not found", 404);
  }

  const offers = item.restaurantId ? await offerRepository.findActive(item.restaurantId) : [];
  return addMenuPrices([item], offers)[0];
};
