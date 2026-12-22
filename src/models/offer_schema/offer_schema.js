import mongoose from "mongoose";

const offerSchema = new mongoose.Schema(
  {
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: "Restaurant", required: true },
    title: {
      ar: { type: String, required: true, trim: true },
      en: { type: String, required: true, trim: true },
    },
    image: { type: String, trim: true },
    discountType: { type: String, enum: ["percentage", "fixed"], required: true },
    discountValue: { type: Number, required: true, min: 0.01 },
    itemIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Item" }],
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false }
);

offerSchema.index({ restaurantId: 1, isActive: 1, startsAt: 1, endsAt: 1 });
export const Offer = mongoose.model("Offer", offerSchema);
