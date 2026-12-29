import mongoose from "mongoose";

const localizedNameSchema = new mongoose.Schema(
  {
    ar: { type: String },
    en: { type: String },
  },
  { _id: false }
);

const orderItemSchema = new mongoose.Schema(
  {
    itemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Item",
      required: true,
    },
    name: { type: localizedNameSchema, required: true },
    variant: {
      name: { type: localizedNameSchema },
    },
    price: { type: Number, required: true, min: 0 },
    discountPerUnit: { type: Number, default: 0, min: 0 },
    finalPrice: { type: Number, min: 0 },
    offerId: { type: mongoose.Schema.Types.ObjectId, ref: "Offer" },
    quantity: { type: Number, required: true, min: 1, validate: Number.isInteger },
    notes: { type: String, trim: true, maxlength: 300 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: true,
    },
    customer: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      area: { type: String, trim: true },
      address: { type: String, trim: true },
    },
    orderType: {
      type: String,
      enum: ["delivery", "pickup", "dine_in"],
      required: true,
    },
    tableNumber: { type: String, trim: true },
    isGroupOrder: { type: Boolean, default: false },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: (items) => items.length > 0,
    },
    subtotal: { type: Number, required: true, min: 0 },
    discountTotal: { type: Number, default: 0, min: 0 },
    deliveryFee: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["pending", "confirmed", "preparing", "ready", "out_for_delivery", "completed", "cancelled"],
      default: "pending",
    },
    notes: { type: String, trim: true },
  },
  { timestamps: true, versionKey: false }
);

orderSchema.index({ restaurantId: 1, createdAt: -1 });
orderSchema.index({ restaurantId: 1, status: 1, createdAt: -1 });

export const Order = mongoose.model("Order", orderSchema);
