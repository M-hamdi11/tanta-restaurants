import mongoose from "mongoose";

const cuisineCategorySchema = new mongoose.Schema(
  {
    name: {
      ar: { type: String, required: true },
      en: { type: String, required: true },
    },
    slug: { type: String, required: true, unique: true },
    image: { type: String, required: true },
    imageCredit: {
      author: { type: String },
      license: { type: String },
      licenseUrl: { type: String },
      sourceUrl: { type: String },
    },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false }
);

export const CuisineCategory = mongoose.model("CuisineCategory", cuisineCategorySchema);
