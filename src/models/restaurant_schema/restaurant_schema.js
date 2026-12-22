import mongoose from "mongoose";

const restaurantSchema = new mongoose.Schema(
  {
    name: {
      ar: { type: String },
      en: { type: String },
    },

    slug: { type: String, unique: true },

    cuisineCategoryIds: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "CuisineCategory",
    }],

    tagline: {
      ar: { type: String },
      en: { type: String },
    },

    logo: { type: String },
    cover: { type: String },

    whatsapp: { type: String },
    phones: [{ type: String }],

    address: {
      ar: { type: String },
      en: { type: String },
      city: { type: String },
      mapUrl: { type: String },
    },

    currency: { type: String, default: "EGP" },
    defaultLanguage: { type: String, default: "ar" },
    theme: {
      primaryColor: { type: String, default: "#E4572E" },
    },

    socials: {
      facebook: { type: String },
      instagram: { type: String },
      tiktok: { type: String },
    },

    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false }
);

restaurantSchema.index({ isActive: 1, createdAt: -1 });
restaurantSchema.index({ cuisineCategoryIds: 1, isActive: 1 });

export const Restaurant = mongoose.model("Restaurant", restaurantSchema);
