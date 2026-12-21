import test from "node:test";
import assert from "node:assert/strict";
import { buildOrderItems } from "../src/modules/order/order_service.js";

const itemId = "507f1f77bcf86cd799439011";
const variantId = "507f1f77bcf86cd799439012";
const menu = [{
  _id: itemId,
  name: { ar: "بيتزا", en: "Pizza" },
  price: 19.99,
  isAvailable: true,
  variants: [{ _id: variantId, name: { en: "Large" }, price: 29.95 }],
}];

test("uses menu prices and calculates in minor units", () => {
  const result = buildOrderItems([
    { itemId, quantity: 3, price: 1 },
    { itemId, variantId, quantity: 2 },
  ], menu);
  assert.equal(result.subtotal, 119.87);
  assert.equal(result.items[0].price, 19.99);
  assert.equal(result.items[1].price, 29.95);
});

test("rejects invalid quantities, missing variants and unavailable items", () => {
  assert.throws(() => buildOrderItems([{ itemId, quantity: -1 }], menu));
  assert.throws(() => buildOrderItems([{ itemId, quantity: 1, variantId: itemId }], menu));
  assert.throws(() => buildOrderItems([{ itemId, quantity: 1 }], [{ ...menu[0], isAvailable: false }]));
});
