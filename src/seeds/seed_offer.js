import "dotenv/config";
import mongoose from "mongoose";
import { db_connection } from "../db_connection/connection.js";
import { Restaurant } from "../models/restaurant_schema/restaurant_schema.js";
import { Item } from "../models/item_schema/item_schema.js";
import { Offer } from "../models/offer_schema/offer_schema.js";

try {
  await db_connection();
  const restaurant = await Restaurant.findOne({ slug: "mabrooka-tanta", isActive: true });
  if (!restaurant) throw new Error("Mabrooka restaurant not found");

  const item = await Item.findOne({ restaurantId: restaurant._id, isAvailable: true, image: { $ne: null } });
  const startsAt = new Date();
  const endsAt = new Date(startsAt.getTime() + 7 * 24 * 60 * 60 * 1000);
  const offer = await Offer.findOneAndUpdate(
    { restaurantId: restaurant._id, "title.en": "Demo 15% Off" },
    {
      $setOnInsert: {
        restaurantId: restaurant._id,
        title: { ar: "عرض تجريبي خصم 15%", en: "Demo 15% Off" },
        image: item?.image || restaurant.cover || undefined,
        discountType: "percentage",
        discountValue: 15,
        itemIds: [],
        startsAt,
        endsAt,
        isActive: true,
      },
    },
    { upsert: true, new: true, runValidators: true }
  );
  console.log("Demo offer:", String(offer._id), "ends:", offer.endsAt.toISOString());
} catch (error) {
  console.error("Offer seed failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
