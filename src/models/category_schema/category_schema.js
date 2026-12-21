import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      index: true,
    },

    name: {
      ar: { type: String },
      en: { type: String },
    },

    image: { type: String },
    imageCredit: {
      author: { type: String },
      license: { type: String },
      licenseUrl: { type: String },
      sourceUrl: { type: String }
    },

    order: { type: Number, default: 0 },

    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false }
);

categorySchema.index({ restaurantId: 1, order: 1 });

export const Category = mongoose.model("Category", categorySchema);