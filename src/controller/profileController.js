import User from "../model/userModel.js";
import bcrypt from "bcryptjs";
import { sendEmailChangeOTP, sendPasswordChangeOTP } from "../utils/sendEmail.js";
import { validateDOB, validateGender } from "../utils/validators.js";

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// ── GET PROFILE ───────────────────────────────────────────────────────────────
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select(
      "firstName lastName email dobDay dobMonth dobYear gender createdAt"
    );
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── UPDATE PROFILE ────────────────────────────────────────────────────────────
export const updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, dobDay, dobMonth, dobYear, gender } = req.body || {};

    if (!firstName || !lastName)
      return res.status(400).json({ message: "First name and last name are required" });

    const dobError = validateDOB(dobDay, dobMonth, dobYear);
    if (dobError) return res.status(400).json({ message: dobError });

    const genderError = validateGender(gender);
    if (genderError) return res.status(400).json({ message: genderError });

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.firstName = firstName.trim();
    user.lastName  = lastName.trim();
    user.dobDay    = parseInt(dobDay);
    user.dobMonth  = parseInt(dobMonth);
    user.dobYear   = parseInt(dobYear);
    user.gender    = gender.toLowerCase();
    await user.save();

    res.status(200).json({
      message:   "Profile updated successfully",
      firstName: user.firstName,
      lastName:  user.lastName,
      dobDay:    user.dobDay,
      dobMonth:  user.dobMonth,
      dobYear:   user.dobYear,
      gender:    user.gender,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── REQUEST PASSWORD CHANGE ───────────────────────────────────────────────────
export const requestPasswordChange = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword)
      return res.status(400).json({ message: "Current password and new password are required" });

    if (newPassword.length < 6)
      return res.status(400).json({ message: "New password must be at least 6 characters" });

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) return res.status(400).json({ message: "Current password is incorrect" });

    const isSame = await bcrypt.compare(newPassword, user.password);
    if (isSame) return res.status(400).json({ message: "New password must be different from current password" });

    const salt = await bcrypt.genSalt(10);
    const hashedNewPassword = await bcrypt.hash(newPassword, salt);

    const otp = generateOTP();
    user.pendingPassword      = hashedNewPassword;
    user.passwordChangeOtp    = otp;
    user.passwordChangeExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendPasswordChangeOTP(user.email, otp);
    res.status(200).json({ message: "An OTP has been sent to your email. Please verify to complete the password change." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── VERIFY PASSWORD CHANGE ────────────────────────────────────────────────────
export const verifyPasswordChange = async (req, res) => {
  try {
    const { otp } = req.body || {};
    if (!otp) return res.status(400).json({ message: "OTP is required" });

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (!user.pendingPassword) return res.status(400).json({ message: "No password change request found. Please request again." });
    if (user.passwordChangeOtp !== otp) return res.status(400).json({ message: "Invalid OTP" });
    if (user.passwordChangeExpiry < new Date()) return res.status(400).json({ message: "OTP has expired. Please request again." });

    await User.findByIdAndUpdate(user._id, {
      password:             user.pendingPassword,
      pendingPassword:      null,
      passwordChangeOtp:    null,
      passwordChangeExpiry: null,
    });

    res.status(200).json({ message: "Password updated successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── REQUEST EMAIL CHANGE ──────────────────────────────────────────────────────
export const requestEmailChange = async (req, res) => {
  try {
    const { newEmail } = req.body || {};
    if (!newEmail) return res.status(400).json({ message: "New email is required" });

    if (newEmail.toLowerCase() === req.user.email.toLowerCase())
      return res.status(400).json({ message: "New email must be different from current email" });

    const emailExists = await User.findOne({ email: newEmail.toLowerCase() });
    if (emailExists) return res.status(400).json({ message: "This email is already registered" });

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const otp = generateOTP();
    user.pendingEmail      = newEmail.toLowerCase();
    user.emailChangeOtp    = otp;
    user.emailChangeExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendEmailChangeOTP(newEmail, otp);
    res.status(200).json({ message: "An OTP has been sent to your new email address. Please verify to complete the change." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── VERIFY EMAIL CHANGE ───────────────────────────────────────────────────────
export const verifyEmailChange = async (req, res) => {
  try {
    const { otp } = req.body || {};
    if (!otp) return res.status(400).json({ message: "OTP is required" });

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (!user.pendingEmail) return res.status(400).json({ message: "No email change request found. Please request again." });
    if (user.emailChangeOtp !== otp) return res.status(400).json({ message: "Invalid OTP" });
    if (user.emailChangeExpiry < new Date()) return res.status(400).json({ message: "OTP has expired. Please request again." });

    user.email             = user.pendingEmail;
    user.pendingEmail      = null;
    user.emailChangeOtp    = null;
    user.emailChangeExpiry = null;
    await user.save();

    res.status(200).json({ message: "Email updated successfully!", email: user.email });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};