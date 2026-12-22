import test from "node:test";
import assert from "node:assert/strict";
import { applyOffers, addMenuPrices, createOffer } from "../src/modules/offer/offer_service.js";
import { offerRepository } from "../src/modules/offer/offer_repository.js";
import { restaurantRepository } from "../src/modules/restaurant/restaurant_repository.js";
import { itemRepository } from "../src/modules/item/item_repository.js";
import { orderRepository } from "../src/modules/order/order_repository.js";
import { createOrder } from "../src/modules/order/order_service.js";

const restaurantId = "507f1f77bcf86cd799439011";
const itemId = "507f1f77bcf86cd799439012";
const offerId = "507f1f77bcf86cd799439013";
const item = { _id: itemId, restaurantId, name: { ar: "فول", en: "Foul" }, price: 19.99, isAvailable: true };
const offer = { _id: offerId, restaurantId, discountType: "percentage", discountValue: 20, itemIds: [itemId] };

test("applies the best unit discount once and rounds before multiplying", () => {
  const result = applyOffers([{ itemId, price: 19.99, quantity: 3 }], [
    { ...offer, _id: "other", discountType: "fixed", discountValue: 2 },
    offer,
  ]);
  assert.equal(result.items[0].discountPerUnit, 4);
  assert.equal(result.items[0].finalPrice, 15.99);
  assert.equal(result.items[0].offerId, offerId);
  assert.equal(result.discountTotal, 12);
});

test("fixed discounts cannot exceed price and unrelated items are excluded", () => {
  const line = { itemId, price: 5, quantity: 2 };
  assert.equal(applyOffers([line], [{ ...offer, itemIds: ["other"] }]).discountTotal, 0);
  assert.equal(applyOffers([line], [{ ...offer, itemIds: [], discountType: "fixed", discountValue: 10 }]).discountTotal, 10);
});

test("menu prices use offers from the same restaurant and include variants", () => {
  const [priced] = addMenuPrices([{ ...item, variants: [{ price: 30 }] }], [
    offer, { ...offer, restaurantId: "other", discountValue: 90 },
  ]);
  assert.equal(priced.finalPrice, 15.99);
  assert.equal(priced.variants[0].finalPrice, 24);
});

test("offer creation rejects an invalid percentage", async (t) => {
  t.mock.method(restaurantRepository, "existsActive", async () => true);
  await assert.rejects(createOffer(restaurantId, {
    title: { ar: "عرض", en: "Offer" }, discountType: "percentage", discountValue: 101,
    startsAt: "2026-01-01", endsAt: "2026-01-02",
  }), { statusCode: 400 });
});

test("order totals use active offers and database prices", async (t) => {
  t.mock.method(restaurantRepository, "findActiveById", async () => ({
    name: { ar: "مطعم" }, whatsapp: "01012345678", currency: "EGP",
  }));
  t.mock.method(itemRepository, "findAll", async () => [item]);
  t.mock.method(offerRepository, "findActive", async (id) => {
    assert.equal(id, restaurantId);
    return [offer];
  });
  t.mock.method(orderRepository, "create", async (data) => data);
  const { order, restaurant, whatsapp } = await createOrder(restaurantId, {
    customer: { name: "Ahmed", phone: "01012345678" },
    orderType: "pickup",
    items: [{ itemId, quantity: 3, price: 1 }],
  });
  assert.equal(order.subtotal, 59.97);
  assert.equal(order.discountTotal, 12);
  assert.equal(order.total, 47.97);
  assert.equal(order.items[0].offerId, offerId);
  assert.equal(whatsapp.number, "201012345678");
  assert.equal(restaurant.whatsapp, "201012345678");
  assert.equal(restaurant._id, restaurantId);
  assert.ok(whatsapp.url.startsWith("https://wa.me/201012345678?text="));
});
