import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const UserSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true },
  lastName:  { type: String, required: true, trim: true },
  email:     { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:  { type: String, required: true },

  // ── Date of Birth ────────────────────────────────────────────
  dobDay:   { type: Number, required: true, min: 1,    max: 31   },
  dobMonth: { type: Number, required: true, min: 1,    max: 12   },
  dobYear:  { type: Number, required: true, min: 1900, max: new Date().getFullYear() },

  // ── Gender — only 3 options ──────────────────────────────────
  gender: { type: String, required: true, enum: ["male", "female", "custom"] },

  // ── Role ────────────────────────────────────────────────────
  role: { type: String, enum: ["user", "admin"], default: "user" },

  // ── Signup OTP Fields ───────────────────────────────────────
  isVerified:  { type: Boolean, default: false },
  otp:         { type: String,  default: null },
  otpExpiry:   { type: Date,    default: null },

  // ── Forgot Password OTP Fields ──────────────────────────────
  resetOtp:       { type: String, default: null },
  resetOtpExpiry: { type: Date,   default: null },

  // ── Email Change Fields ─────────────────────────────────────
  pendingEmail:      { type: String, default: null },
  emailChangeOtp:    { type: String, default: null },
  emailChangeExpiry: { type: Date,   default: null },

  // ── Password Change OTP Fields ──────────────────────────────
  pendingPassword:      { type: String, default: null },
  passwordChangeOtp:    { type: String, default: null },
  passwordChangeExpiry: { type: Date,   default: null },

  // ── Block Field ─────────────────────────────────────────────
  isBlocked: { type: Boolean, default: false },

  // ── Login Lock Fields ───────────────────────────────────────
  loginAttempts: { type: Number,  default: 0 },
  isLocked:      { type: Boolean, default: false },
  lockUntil:     { type: Date }
}, { timestamps: true });

// Password hash middleware
UserSchema.pre("save", async function () {
  try {
    if (!this.isModified("password")) return;
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  } catch (err) {
    throw err;
  }
});

// Compare password
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Increment login attempts & lock account
UserSchema.methods.incLoginAttempts = async function () {
  const LOCK_TIME = 15 * 60 * 1000;
  if (this.lockUntil && this.lockUntil < Date.now()) {
    this.loginAttempts = 1;
    this.isLocked = false;
    this.lockUntil = undefined;
  } else {
    this.loginAttempts += 1;
    if (this.loginAttempts >= 3) {
      this.isLocked = true;
      this.lockUntil = Date.now() + LOCK_TIME;
    }
  }
  await this.save({ validateBeforeSave: false });
};

export default mongoose.model("User", UserSchema);