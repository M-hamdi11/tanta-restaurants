import { orderRepository } from "./order_repository.js";
import { itemRepository } from "../item/item_repository.js";
import { restaurantRepository } from "../restaurant/restaurant_repository.js";
import { AppError } from "../../utils/AppError.js";
import { assertValidObjectId } from "../../utils/validateObjectId.js";

// Calculate in minor units to avoid accumulating floating point errors.
const toMinorUnits = (price) => {
  const units = Math.round(price * 100);
  if (typeof price !== "number" || !Number.isFinite(price) || price < 0 ||
      !Number.isSafeInteger(units) || Math.abs(price * 100 - units) > 0.000001) {
    throw new AppError("Invalid menu price", 500);
  }
  return units;
};

export const buildOrderItems = (requestedItems, menuItems) => {
  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    throw new AppError("At least one item is required", 400);
  }
  const menuById = new Map(menuItems.map((item) => [String(item._id), item]));
  let subtotalUnits = 0;
  const items = requestedItems.map((entry) => {
    if (!entry || typeof entry !== "object") throw new AppError("Invalid order item", 400);
    assertValidObjectId(entry.itemId, "item id");
    if (!Number.isSafeInteger(entry.quantity) || entry.quantity < 1) {
      throw new AppError("Quantity must be a positive integer", 400);
    }
    const item = menuById.get(String(entry.itemId).toLowerCase());
    if (!item || !item.isAvailable) throw new AppError("Item not found or unavailable", 400);
    let variant;
    if (entry.variantId !== undefined && entry.variantId !== null) {
      assertValidObjectId(entry.variantId, "variant id");
      variant = item.variants?.find((value) => String(value._id) === String(entry.variantId).toLowerCase());
      if (!variant) throw new AppError("Variant not found", 400);
    }
    const unitPrice = toMinorUnits(variant ? variant.price : item.price);
    const lineUnits = unitPrice * entry.quantity;
    subtotalUnits += lineUnits;
    if (!Number.isSafeInteger(lineUnits) || !Number.isSafeInteger(subtotalUnits)) {
      throw new AppError("Order total is too large", 400);
    }
    return {
      itemId: item._id,
      name: item.name,
      ...(variant ? { variant: { name: variant.name } } : {}),
      price: unitPrice / 100,
      quantity: entry.quantity,
    };
  });
  return { items, subtotal: subtotalUnits / 100 };
};

export const createOrder = async (restaurantId, body) => {
  assertValidObjectId(restaurantId, "restaurant id");
  if (!(await restaurantRepository.existsActive(restaurantId))) {
    throw new AppError("Restaurant not found", 404);
  }
  const { customer, orderType, items: requestedItems, notes } = body || {};
  if (!customer || typeof customer.name !== "string" || !customer.name.trim() ||
      typeof customer.phone !== "string" || !customer.phone.trim()) {
    throw new AppError("Customer name and phone are required", 400);
  }
  if (!["delivery", "pickup", "dine_in"].includes(orderType)) {
    throw new AppError("Invalid order type", 400);
  }
  if (orderType === "delivery" &&
      (typeof customer.address !== "string" || !customer.address.trim())) {
    throw new AppError("Delivery address is required", 400);
  }
  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    throw new AppError("At least one item is required", 400);
  }
  for (const entry of requestedItems) {
    if (!entry || typeof entry !== "object") throw new AppError("Invalid order item", 400);
    assertValidObjectId(entry.itemId, "item id");
  }
  const ids = [...new Set(requestedItems.map((entry) => String(entry.itemId).toLowerCase()))];
  const menuItems = await itemRepository.findAll({
    _id: { $in: ids },
    restaurantId,
    isAvailable: true,
  });
  const { items, subtotal } = buildOrderItems(requestedItems, menuItems);
  // The restaurant model has no delivery fee configured yet.
  const deliveryFee = 0;
  return await orderRepository.create({
    restaurantId,
    customer: { name: customer.name, phone: customer.phone, address: customer.address },
    orderType,
    items,
    subtotal,
    deliveryFee,
    total: subtotal,
    notes,
  });
};
