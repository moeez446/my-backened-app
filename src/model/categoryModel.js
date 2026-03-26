import mongoose from "mongoose";

const CategorySchema = new mongoose.Schema(
  {
    name: {
      type:     String,
      required: true,
      trim:     true,
      unique:   true,
    },
    image: {
      url:       { type: String, required: true },
      public_id: { type: String, required: true },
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

export default mongoose.model("Category", CategorySchema);