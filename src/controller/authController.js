import User from "../model/userModel.js";
import generateToken from "../utils/generateToken.js";
import { sendOTPEmail, sendResetOTPEmail } from "../utils/sendEmail.js";
import { validateDOB, validateGender } from "../utils/validators.js";
import BlacklistedToken from "../model/blacklistedTokenModel.js";
import jwt from "jsonwebtoken";

// ── Helper: 6 digit OTP ───────────────────────────────────────────────────────
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// ── SIGNUP ────────────────────────────────────────────────────────────────────
export const signup = async (req, res) => {
  try {
    const { firstName, lastName, email, password, dobDay, dobMonth, dobYear, gender } = req.body || {};

    if (!firstName || !lastName || !email || !password)
      return res.status(400).json({ message: "First name, last name, email and password are required" });

    const dobError = validateDOB(dobDay, dobMonth, dobYear);
    if (dobError) return res.status(400).json({ message: dobError });

    const genderError = validateGender(gender);
    if (genderError) return res.status(400).json({ message: genderError });

    const existingUser = await User.findOne({ email });
    if (existingUser && existingUser.isVerified)
      return res.status(400).json({ message: "Email is already registered" });

    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    const userData = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email,
      password,
      dobDay: parseInt(dobDay),
      dobMonth: parseInt(dobMonth),
      dobYear: parseInt(dobYear),
      gender: gender.toLowerCase(),
      otp,
      otpExpiry,
      isVerified: false,
    };

    if (existingUser && !existingUser.isVerified) {
      Object.assign(existingUser, userData);
      await existingUser.save();
    } else {
      await User.create(userData);
    }

    await sendOTPEmail(email, otp);
    res.status(200).json({ message: "OTP has been sent to your email address", email });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── VERIFY OTP (Signup) ───────────────────────────────────────────────────────
export const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body || {};
    if (!email || !otp)
      return res.status(400).json({ message: "Email and OTP are required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.isVerified) return res.status(400).json({ message: "Email is already verified" });
    if (user.otp !== otp) return res.status(400).json({ message: "Invalid OTP" });
    if (user.otpExpiry < new Date()) return res.status(400).json({ message: "OTP has expired. Please sign up again" });

    user.isVerified = true;
    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    res.status(200).json({
      message: "Email verified successfully!",
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      dobDay: user.dobDay,
      dobMonth: user.dobMonth,
      dobYear: user.dobYear,
      gender: user.gender,
      token: generateToken(user._id),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── RESEND OTP ────────────────────────────────────────────────────────────────
export const resendOTP = async (req, res) => {
  try {
    const { email } = req.body || {};
    if (!email) return res.status(400).json({ message: "Email is required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.isVerified) return res.status(400).json({ message: "Email is already verified" });

    const otp = generateOTP();
    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendOTPEmail(email, otp);
    res.status(200).json({ message: "A new OTP has been sent to your email address" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── LOGIN ─────────────────────────────────────────────────────────────────────
export const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password)
      return res.status(400).json({ message: "Email and password are required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid email or password" });

    if (!user.isVerified)
      return res.status(403).json({ message: "Please verify your email before logging in" });

    if (user.isBlocked)
      return res.status(403).json({ message: "Your account has been blocked. Please contact support." });

    if (user.isLocked) {
      const remaining = Math.ceil((user.lockUntil - Date.now()) / 60000);
      return res.status(403).json({
        message: `Your account is locked. Try again in ${remaining} minute(s) or use Forgot Password`,
        isLocked: true,
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      await user.incLoginAttempts();
      const updatedUser = await User.findOne({ email });
      if (updatedUser.isLocked) {
        return res.status(403).json({
          message: "Too many failed attempts. Your account has been locked for 15 minutes. Please use Forgot Password.",
          isLocked: true,
        });
      }
      const attemptsLeft = 3 - updatedUser.loginAttempts;
      return res.status(400).json({
        message: `Invalid email or password. ${attemptsLeft} attempt(s) remaining.`,
      });
    }

    user.loginAttempts = 0;
    user.isLocked = false;
    user.lockUntil = undefined;
    await user.save();

    res.json({
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      dobDay: user.dobDay,
      dobMonth: user.dobMonth,
      dobYear: user.dobYear,
      gender: user.gender,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── LOGOUT ────────────────────────────────────────────────────────────────────
export const logout = async (req, res) => {
  try {
    const token = req.token; // middleware se aaya

    // Token ki expiry nikalo
    const decoded = jwt.decode(token);
    const expiresAt = new Date(decoded.exp * 1000); // JWT exp milliseconds mein

    // Token blacklist mein daal do
    await BlacklistedToken.create({ token, expiresAt });

    res.status(200).json({ message: "Logged out successfully." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── FORGOT PASSWORD ───────────────────────────────────────────────────────────
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body || {};
    if (!email) return res.status(400).json({ message: "Email is required" });

    const user = await User.findOne({ email });
    if (!user || !user.isVerified)
      return res.status(200).json({ message: "If this email is registered, an OTP has been sent" });

    const otp = generateOTP();
    user.resetOtp = otp;
    user.resetOtpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendResetOTPEmail(email, otp);
    res.status(200).json({ message: "Password reset OTP has been sent to your email", email });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── VERIFY RESET OTP ──────────────────────────────────────────────────────────
export const verifyResetOTP = async (req, res) => {
  try {
    const { email, otp } = req.body || {};
    if (!email || !otp)
      return res.status(400).json({ message: "Email and OTP are required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.resetOtp !== otp) return res.status(400).json({ message: "Invalid OTP" });
    if (user.resetOtpExpiry < new Date()) return res.status(400).json({ message: "OTP has expired. Please request a new one" });

    res.status(200).json({ message: "OTP verified. Please set your new password", email });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── RESET PASSWORD ────────────────────────────────────────────────────────────
export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body || {};
    if (!email || !otp || !newPassword)
      return res.status(400).json({ message: "Email, OTP and new password are required" });

    if (newPassword.length < 6)
      return res.status(400).json({ message: "Password must be at least 6 characters" });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.resetOtp !== otp) return res.status(400).json({ message: "Invalid OTP" });
    if (user.resetOtpExpiry < new Date()) return res.status(400).json({ message: "OTP has expired. Please request a new one" });

    user.password = newPassword;
    user.resetOtp = null;
    user.resetOtpExpiry = null;
    user.loginAttempts = 0;
    user.isLocked = false;
    user.lockUntil = undefined;
    await user.save();

    res.status(200).json({ message: "Password has been reset successfully. You can now log in." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};