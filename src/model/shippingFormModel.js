import mongoose from "mongoose";

const ShippingFormSchema = new mongoose.Schema(
  {
    user: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      "User",
      required: true,
    },
    name:    { type: String, required: true },
    phone:   { type: String, required: true },
    address: { type: String, required: true },
    city:    { type: String, required: true },
    state:   { type: String, required: true },
    country: { type: String, required: true },
    zipCode: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("ShippingForm", ShippingFormSchema);