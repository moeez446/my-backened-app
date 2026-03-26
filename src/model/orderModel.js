import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema(
  {
    user: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      "User",
      required: true,
    },
    items: [
      {
        product: {
          type:     mongoose.Schema.Types.ObjectId,
          ref:      "Product",
          required: true,
        },
        quantity: { type: Number, required: true },
        price:    { type: Number, required: true },
      },
    ],
    shippingInfo: {
      name:        { type: String, required: true },
      phone:       { type: String, required: true },
      address:     { type: String, required: true },
      city:        { type: String, required: true },
      state:       { type: String, required: true },
      country:     { type: String, required: true },
      zipCode:     { type: String, required: true },
    },
    totalPrice:     { type: Number, required: true },
    paymentMethod:  { type: String, enum: ["cod", "online"], required: true },
    paymentStatus:  { type: String, enum: ["pending", "paid", "failed"], default: "pending" },
    stripePaymentIntentId: { type: String, default: null },
    orderStatus: {
      type:    String,
      enum:    ["placed", "confirmed", "shipped", "delivered", "cancelled"],
      default: "placed",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Order", OrderSchema);