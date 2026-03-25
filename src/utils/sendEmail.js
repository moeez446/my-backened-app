import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ── Signup OTP Email ──────────────────────────────────────────────────────────
export const sendOTPEmail = async (email, otp) => {
  await transporter.sendMail({
    from: `"MyApp" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Your OTP Code – Email Verification",
    html: `
      <div style="font-family:'Segoe UI',sans-serif;max-width:480px;margin:auto;padding:32px;background:#f9f9f9;border-radius:12px;border:1px solid #eee;">
        <h2 style="color:#4F46E5;margin-bottom:8px;">Verify Your Email</h2>
        <p style="color:#555;font-size:15px;">Use the OTP below to verify your account:</p>
        <div style="font-size:40px;font-weight:800;letter-spacing:12px;color:#4F46E5;text-align:center;padding:24px;background:#EEF2FF;border-radius:10px;margin:24px 0;">
          ${otp}
        </div>
        <p style="color:#999;font-size:13px;">⏳ This OTP is valid for <strong>10 minutes</strong> only.</p>
        <p style="color:#bbb;font-size:12px;margin-top:16px;">If you did not create an account, please ignore this email.</p>
      </div>
    `,
  });
};

// ── Forgot Password OTP Email ─────────────────────────────────────────────────
export const sendResetOTPEmail = async (email, otp) => {
  await transporter.sendMail({
    from: `"MyApp" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Password Reset OTP – MyApp",
    html: `
      <div style="font-family:'Segoe UI',sans-serif;max-width:480px;margin:auto;padding:32px;background:#f9f9f9;border-radius:12px;border:1px solid #eee;">
        <h2 style="color:#DC2626;margin-bottom:8px;">Password Reset Request</h2>
        <p style="color:#555;font-size:15px;">Use the OTP below to reset your password:</p>
        <div style="font-size:40px;font-weight:800;letter-spacing:12px;color:#DC2626;text-align:center;padding:24px;background:#FEF2F2;border-radius:10px;margin:24px 0;">
          ${otp}
        </div>
        <p style="color:#999;font-size:13px;">⏳ This OTP is valid for <strong>10 minutes</strong> only.</p>
        <p style="color:#bbb;font-size:12px;margin-top:16px;">If you did not request a password reset, please ignore this email.</p>
      </div>
    `,
  });
};

// ── Email Change OTP ──────────────────────────────────────────────────────────
export const sendEmailChangeOTP = async (newEmail, otp) => {
  await transporter.sendMail({
    from: `"MyApp" <${process.env.EMAIL_USER}>`,
    to: newEmail,
    subject: "Verify Your New Email Address – MyApp",
    html: `
      <div style="font-family:'Segoe UI',sans-serif;max-width:480px;margin:auto;padding:32px;background:#f9f9f9;border-radius:12px;border:1px solid #eee;">
        <h2 style="color:#059669;margin-bottom:8px;">Confirm New Email Address</h2>
        <p style="color:#555;font-size:15px;">Use the OTP below to confirm your new email address:</p>
        <div style="font-size:40px;font-weight:800;letter-spacing:12px;color:#059669;text-align:center;padding:24px;background:#ECFDF5;border-radius:10px;margin:24px 0;">
          ${otp}
        </div>
        <p style="color:#999;font-size:13px;">⏳ This OTP is valid for <strong>10 minutes</strong> only.</p>
        <p style="color:#bbb;font-size:12px;margin-top:16px;">If you did not request an email change, please ignore this email.</p>
      </div>
    `,
  });
};

// ── Password Change OTP ───────────────────────────────────────────────────────
export const sendPasswordChangeOTP = async (email, otp) => {
  await transporter.sendMail({
    from: `"MyApp" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Password Change OTP – MyApp",
    html: `
      <div style="font-family:'Segoe UI',sans-serif;max-width:480px;margin:auto;padding:32px;background:#f9f9f9;border-radius:12px;border:1px solid #eee;">
        <h2 style="color:#D97706;margin-bottom:8px;">Password Change Request</h2>
        <p style="color:#555;font-size:15px;">Use the OTP below to confirm your password change:</p>
        <div style="font-size:40px;font-weight:800;letter-spacing:12px;color:#D97706;text-align:center;padding:24px;background:#FFFBEB;border-radius:10px;margin:24px 0;">
          ${otp}
        </div>
        <p style="color:#999;font-size:13px;">⏳ This OTP is valid for <strong>10 minutes</strong> only.</p>
        <p style="color:#bbb;font-size:12px;margin-top:16px;">If you did not request a password change, please ignore this email.</p>
      </div>
    `,
  });
};