import mongoose from "mongoose";

const BlacklistedTokenSchema = new mongoose.Schema({
    token: {
        type: String,
        required: true,
        unique: true,
    },
    // Token automatically delete ho jaye jab expire ho — TTL index
    expiresAt: {
        type: Date,
        required: true,
        index: { expires: 0 }, // MongoDB automatically delete karega
    },
});

export default mongoose.model("BlacklistedToken", BlacklistedTokenSchema);