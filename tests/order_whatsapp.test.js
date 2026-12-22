import test from "node:test";
import assert from "node:assert/strict";
import { buildOrderWhatsApp, normalizeWhatsAppNumber } from "../src/modules/order/order_whatsapp.js";
import { getOrder } from "../src/modules/order/order_service.js";
import { restaurantRepository } from "../src/modules/restaurant/restaurant_repository.js";
import { orderRepository } from "../src/modules/order/order_repository.js";

const restaurantId = "507f1f77bcf86cd799439011";
const orderId = "507f1f77bcf86cd799439012";
const order = {
  _id: orderId, customer: { name: "أحمد", phone: "01012345678", address: "طنطا" },
  orderType: "delivery", items: [{ name: { ar: "فول" }, price: 20, finalPrice: 16, quantity: 3 }],
  subtotal: 60, discountTotal: 12, deliveryFee: 0, total: 48,
};

test("formats the restaurant number and order message", () => {
  assert.equal(normalizeWhatsAppNumber("+20 101 234 5678"), "201012345678");
  assert.equal(normalizeWhatsAppNumber("01012345678"), "201012345678");
  const result = buildOrderWhatsApp(order, { whatsapp: "01012345678", currency: "EGP" });
  assert.equal(new URL(result.url).searchParams.get("text"), result.message);
  assert.ok(result.message.includes("48.00"));
  assert.ok(result.message.includes("فول"));
});

test("missing WhatsApp number leaves the link null", () => {
  assert.equal(buildOrderWhatsApp(order, {}).url, null);
});

test("fetches an order for its restaurant with the same WhatsApp response", async (t) => {
  t.mock.method(restaurantRepository, "findActiveById", async () => ({ whatsapp: "01012345678" }));
  t.mock.method(orderRepository, "findOne", async (filter) => {
    assert.deepEqual(filter, { _id: orderId, restaurantId });
    return order;
  });
  const result = await getOrder(restaurantId, orderId);
  assert.equal(result.order._id, orderId);
  assert.equal(result.whatsapp.number, "201012345678");
});
