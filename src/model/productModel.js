import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema(
  {
    name: {
      type:     String,
      required: true,
      trim:     true,
    },
    description: {
      type:     String,
      required: true,
      trim:     true,
    },
    price: {
      type:     Number,
      required: true,
      min:      0,
    },
    discountPrice: {
      type:    Number,
      default: null,
      min:     0,
    },
    images: [
      {
        url:       { type: String, required: true },
        public_id: { type: String, required: true },
      },
    ],
    category: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      "Category",
      required: true,
    },
    stock: {
      type:     Number,
      required: true,
      default:  0,
      min:      0,
    },
    isActive: {
      type:    Boolean,
      default: true,
    },
    createdBy: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      "User",
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Product", ProductSchema);