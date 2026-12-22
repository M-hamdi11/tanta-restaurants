import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { CuisineCategory } from "../src/models/cuisine_category_schema/cuisine_category_schema.js";
import { restaurantRepository } from "../src/modules/restaurant/restaurant_repository.js";
import { getAllRestaurants } from "../src/modules/restaurant/restaurant_service.js";

test("seed categories have unique slugs and valid image credits", async () => {
  const categories = JSON.parse(await readFile(new URL("../src/seeds/cuisine_categories.json", import.meta.url), "utf8"));
  assert.equal(new Set(categories.map((category) => category.slug)).size, categories.length);
  for (const category of categories) {
    await new CuisineCategory(category).validate();
    assert.ok(category.imageCredit.sourceUrl);
    assert.ok(category.imageCredit.licenseUrl);
  }
});

test("restaurant listing filters by the selected cuisine", async (t) => {
  const categoryId = "507f1f77bcf86cd799439011";
  t.mock.method(CuisineCategory, "findOne", (filter) => {
    assert.deepEqual(filter, { slug: "crepe", isActive: true });
    return { lean: async () => ({ _id: categoryId }) };
  });
  t.mock.method(restaurantRepository, "findAllActive", async (filter) => {
    assert.deepEqual(filter, { cuisineCategoryIds: categoryId });
    return [];
  });
  assert.deepEqual(await getAllRestaurants({ cuisine: "crepe" }), []);
});

test("unknown cuisine returns 404", async (t) => {
  t.mock.method(CuisineCategory, "findOne", () => ({ lean: async () => null }));
  await assert.rejects(getAllRestaurants({ cuisine: "unknown" }), { statusCode: 404 });
});
