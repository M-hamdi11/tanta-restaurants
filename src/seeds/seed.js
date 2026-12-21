import "dotenv/config";
import mongoose from "mongoose";
import { readFile } from "node:fs/promises";
import { db_connection } from "../db_connection/connection.js";
import { Restaurant } from "../models/restaurant_schema/restaurant_schema.js";
import { Category } from "../models/category_schema/category_schema.js";
import { Item } from "../models/item_schema/item_schema.js";

const data = JSON.parse(await readFile(new URL("./mabrooka_menu.json", import.meta.url), "utf8"));

// Validate the input before connecting or writing anything.
if (!data.restaurant?.slug || !Array.isArray(data.categories)) {
  throw new Error("Restaurant slug and categories array are required");
}
for (const category of data.categories) {
  if (!category.name?.ar || !Array.isArray(category.items)) {
    throw new Error("Each category needs an Arabic name and items array");
  }
  for (const item of category.items) {
    if (!item.name?.ar || !Number.isFinite(item.price) || item.price < 0) {
      throw new Error("Each item needs an Arabic name and a valid price");
    }
  }
}

try {
  await db_connection();
  const restaurant = await Restaurant.findOneAndUpdate(
    { slug: data.restaurant.slug },
    { $set: data.restaurant },
    { upsert: true, new: true, runValidators: true }
  );
  let itemCount = 0;
  for (const [categoryOrder, category] of data.categories.entries()) {
    const { items, ...categoryData } = category;
    const savedCategory = await Category.findOneAndUpdate(
      { restaurantId: restaurant._id, "name.ar": category.name.ar },
      { $set: { ...categoryData, restaurantId: restaurant._id, order: categoryOrder } },
      { upsert: true, new: true, runValidators: true }
    );
    for (const [itemOrder, item] of items.entries()) {
      await Item.findOneAndUpdate(
        { restaurantId: restaurant._id, categoryId: savedCategory._id, "name.ar": item.name.ar },
        { $set: { ...item, restaurantId: restaurant._id, categoryId: savedCategory._id, order: itemOrder } },
        { upsert: true, new: true, runValidators: true }
      );
      itemCount++;
    }
  }
  console.log(`Seeded ${restaurant.slug}: ${data.categories.length} categories, ${itemCount} items`);
} catch (error) {
  console.error("Seed failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
