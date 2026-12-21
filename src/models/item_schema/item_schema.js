import mongoose from "mongoose";

const itemSchema = new mongoose.Schema(
  {
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
    },

    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
    },

    name: {
      ar: { type: String },
      en: { type: String },
    },

    description: {
      ar: { type: String },
      en: { type: String },
    },

    price: { type: Number },

    variants: [
      {
        name: {
          ar: { type: String },
          en: { type: String },
        },
        price: { type: Number },
      },
    ],

    image: { type: String },
    imageCredit: {
      author: { type: String },
      license: { type: String },
      licenseUrl: { type: String },
      sourceUrl: { type: String },
      note: { type: String },
    },

    order: { type: Number, default: 0 },

    isAvailable: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false }
);

itemSchema.index({ restaurantId: 1, categoryId: 1, order: 1 });
itemSchema.index({ categoryId: 1, order: 1 });

export const Item = mongoose.model("Item", itemSchema);