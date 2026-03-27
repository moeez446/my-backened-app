import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ── Signup OTP ────────────────────────────────────────────────
export const sendOTPEmail = async (email, otp) => {
  await transporter.sendMail({
    from:    `"MyApp" <${process.env.EMAIL_USER}>`,
    to:      email,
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

// ── Forgot Password OTP ───────────────────────────────────────
export const sendResetOTPEmail = async (email, otp) => {
  await transporter.sendMail({
    from:    `"MyApp" <${process.env.EMAIL_USER}>`,
    to:      email,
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

// ── Email Change OTP ──────────────────────────────────────────
export const sendEmailChangeOTP = async (newEmail, otp) => {
  await transporter.sendMail({
    from:    `"MyApp" <${process.env.EMAIL_USER}>`,
    to:      newEmail,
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

// ── Password Change OTP ───────────────────────────────────────
export const sendPasswordChangeOTP = async (email, otp) => {
  await transporter.sendMail({
    from:    `"MyApp" <${process.env.EMAIL_USER}>`,
    to:      email,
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

// ── Order Placed — User ───────────────────────────────────────
export const sendOrderPlacedUser = async (email, order) => {
  const itemsHTML = order.items.map((item) => `
    <tr>
      <td style="padding:8px;border-bottom:1px solid #eee;">${item.product?.name || "Product"}</td>
      <td style="padding:8px;border-bottom:1px solid #eee;text-align:center;">${item.quantity}</td>
      <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">$${item.price * item.quantity}</td>
    </tr>
  `).join("");

  const deliveryDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toDateString();

  await transporter.sendMail({
    from:    `"MyApp" <${process.env.EMAIL_USER}>`,
    to:      email,
    subject: `Order Placed Successfully — #${order._id}`,
    html: `
      <div style="font-family:'Segoe UI',sans-serif;max-width:600px;margin:auto;padding:32px;background:#f9f9f9;border-radius:12px;border:1px solid #eee;">
        <h2 style="color:#4F46E5;margin-bottom:8px;">Order Placed Successfully! 🎉</h2>
        <p style="color:#555;font-size:15px;">Thank you for your order. Here are your details:</p>

        <div style="background:#EEF2FF;padding:16px;border-radius:10px;margin:16px 0;">
          <p style="margin:4px 0;color:#4F46E5;"><strong>Order ID:</strong> #${order._id}</p>
          <p style="margin:4px 0;color:#4F46E5;"><strong>Payment:</strong> ${order.paymentMethod === "cod" ? "Cash on Delivery" : "Online Payment"}</p>
          <p style="margin:4px 0;color:#4F46E5;"><strong>Status:</strong> ${order.orderStatus.toUpperCase()}</p>
          <p style="margin:4px 0;color:#4F46E5;"><strong>Estimated Delivery:</strong> ${deliveryDate} 📦</p>
        </div>

        <div style="background:#FFF7ED;padding:12px 16px;border-radius:10px;border-left:4px solid #D97706;margin:16px 0;">
          <p style="margin:0;color:#D97706;font-size:13px;">⚠️ You can cancel this order within <strong>1 hour</strong> of placing it.</p>
        </div>

        <table style="width:100%;border-collapse:collapse;margin:16px 0;">
          <thead>
            <tr style="background:#4F46E5;color:#fff;">
              <th style="padding:8px;text-align:left;">Product</th>
              <th style="padding:8px;text-align:center;">Qty</th>
              <th style="padding:8px;text-align:right;">Price</th>
            </tr>
          </thead>
          <tbody>${itemsHTML}</tbody>
        </table>

        <div style="text-align:right;padding:8px 0;border-top:2px solid #4F46E5;">
          <strong style="color:#4F46E5;font-size:18px;">Total: $${order.totalPrice}</strong>
        </div>

        <div style="background:#fff;padding:16px;border-radius:10px;margin:16px 0;border:1px solid #eee;">
          <h3 style="color:#555;margin-top:0;">Shipping Address</h3>
          <p style="color:#555;margin:4px 0;">${order.shippingInfo.name}</p>
          <p style="color:#555;margin:4px 0;">${order.shippingInfo.phone}</p>
          <p style="color:#555;margin:4px 0;">${order.shippingInfo.address}, ${order.shippingInfo.city}</p>
          <p style="color:#555;margin:4px 0;">${order.shippingInfo.state}, ${order.shippingInfo.country} — ${order.shippingInfo.zipCode}</p>
        </div>
        <p style="color:#999;font-size:13px;">⏳ We will notify you when your order status changes.</p>
      </div>
    `,
  });
};

// ── Order Placed — Admin ──────────────────────────────────────
export const sendOrderPlacedAdmin = async (order, userEmail) => {
  const itemsHTML = order.items.map((item) => `
    <tr>
      <td style="padding:8px;border-bottom:1px solid #eee;">${item.product?.name || "Product"}</td>
      <td style="padding:8px;border-bottom:1px solid #eee;text-align:center;">${item.quantity}</td>
      <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">$${item.price * item.quantity}</td>
    </tr>
  `).join("");

  await transporter.sendMail({
    from:    `"MyApp" <${process.env.EMAIL_USER}>`,
    to:      process.env.ADMIN_EMAIL,
    subject: `New Order Received — #${order._id}`,
    html: `
      <div style="font-family:'Segoe UI',sans-serif;max-width:600px;margin:auto;padding:32px;background:#f9f9f9;border-radius:12px;border:1px solid #eee;">
        <h2 style="color:#DC2626;margin-bottom:8px;">New Order Received! 🛒</h2>
        <div style="background:#FEF2F2;padding:16px;border-radius:10px;margin:16px 0;">
          <p style="margin:4px 0;color:#DC2626;"><strong>Order ID:</strong> #${order._id}</p>
          <p style="margin:4px 0;color:#DC2626;"><strong>Customer:</strong> ${userEmail}</p>
          <p style="margin:4px 0;color:#DC2626;"><strong>Payment:</strong> ${order.paymentMethod === "cod" ? "Cash on Delivery" : "Online Payment"}</p>
          <p style="margin:4px 0;color:#DC2626;"><strong>Payment Status:</strong> ${order.paymentStatus.toUpperCase()}</p>
        </div>
        <table style="width:100%;border-collapse:collapse;margin:16px 0;">
          <thead>
            <tr style="background:#DC2626;color:#fff;">
              <th style="padding:8px;text-align:left;">Product</th>
              <th style="padding:8px;text-align:center;">Qty</th>
              <th style="padding:8px;text-align:right;">Price</th>
            </tr>
          </thead>
          <tbody>${itemsHTML}</tbody>
        </table>
        <div style="text-align:right;padding:8px 0;border-top:2px solid #DC2626;">
          <strong style="color:#DC2626;font-size:18px;">Total: $${order.totalPrice}</strong>
        </div>
        <div style="background:#fff;padding:16px;border-radius:10px;margin:16px 0;border:1px solid #eee;">
          <h3 style="color:#555;margin-top:0;">Shipping Address</h3>
          <p style="color:#555;margin:4px 0;">${order.shippingInfo.name}</p>
          <p style="color:#555;margin:4px 0;">${order.shippingInfo.phone}</p>
          <p style="color:#555;margin:4px 0;">${order.shippingInfo.address}, ${order.shippingInfo.city}</p>
          <p style="color:#555;margin:4px 0;">${order.shippingInfo.state}, ${order.shippingInfo.country} — ${order.shippingInfo.zipCode}</p>
        </div>
      </div>
    `,
  });
};

// ── Order Status Update — User ────────────────────────────────
export const sendOrderStatusUpdate = async (email, order) => {
  const statusColors   = { placed: "#4F46E5", confirmed: "#059669", shipped: "#D97706", delivered: "#16A34A", cancelled: "#DC2626" };
  const statusMessages = { placed: "Your order has been placed.", confirmed: "Your order has been confirmed.", shipped: "Your order is on the way! 🚚", delivered: "Your order has been delivered. Enjoy! 🎉", cancelled: "Your order has been cancelled." };
  const paymentColors  = { pending: "#D97706", paid: "#16A34A", failed: "#DC2626", refunded: "#059669" };
  const color          = statusColors[order.orderStatus]    || "#4F46E5";
  const paymentColor   = paymentColors[order.paymentStatus] || "#555";

  await transporter.sendMail({
    from:    `"MyApp" <${process.env.EMAIL_USER}>`,
    to:      email,
    subject: `Order Update — #${order._id} is now ${order.orderStatus.toUpperCase()}`,
    html: `
      <div style="font-family:'Segoe UI',sans-serif;max-width:480px;margin:auto;padding:32px;background:#f9f9f9;border-radius:12px;border:1px solid #eee;">
        <h2 style="color:${color};margin-bottom:8px;">Order Status Updated</h2>
        <p style="color:#555;font-size:15px;">${statusMessages[order.orderStatus]}</p>
        <div style="text-align:center;padding:24px;background:#fff;border-radius:10px;border:2px solid ${color};margin:24px 0;">
          <p style="color:#999;margin:0;font-size:13px;">Order ID</p>
          <p style="color:#333;margin:4px 0;font-size:16px;font-weight:600;">#${order._id}</p>
          <p style="color:#999;margin:12px 0 4px;font-size:13px;">Order Status</p>
          <p style="color:${color};font-size:32px;font-weight:800;margin:0;letter-spacing:4px;">${order.orderStatus.toUpperCase()}</p>
          <p style="color:#999;margin:12px 0 4px;font-size:13px;">Payment Status</p>
          <p style="color:${paymentColor};font-size:22px;font-weight:800;margin:0;letter-spacing:2px;">${order.paymentStatus.toUpperCase()}</p>
        </div>
        <div style="background:#fff;padding:16px;border-radius:10px;border:1px solid #eee;">
          <p style="margin:4px 0;color:#555;"><strong>Payment:</strong> ${order.paymentMethod === "cod" ? "Cash on Delivery" : "Online Payment"}</p>
          <p style="margin:4px 0;color:#555;"><strong>Total:</strong> $${order.totalPrice}</p>
        </div>
        <p style="color:#999;font-size:13px;margin-top:16px;">If you have any questions, please contact our support.</p>
      </div>
    `,
  });
};

// ── Cancel Request — Admin ────────────────────────────────────
export const sendCancelRequestAdmin = async (order, userEmail) => {
  await transporter.sendMail({
    from:    `"MyApp" <${process.env.EMAIL_USER}>`,
    to:      process.env.ADMIN_EMAIL,
    subject: `Cancel Request — Order #${order._id}`,
    html: `
      <div style="font-family:'Segoe UI',sans-serif;max-width:480px;margin:auto;padding:32px;background:#f9f9f9;border-radius:12px;border:1px solid #eee;">
        <h2 style="color:#D97706;margin-bottom:8px;">Cancel Request Received ⚠️</h2>
        <div style="background:#FFFBEB;padding:16px;border-radius:10px;margin:16px 0;">
          <p style="margin:4px 0;color:#D97706;"><strong>Order ID:</strong> #${order._id}</p>
          <p style="margin:4px 0;color:#D97706;"><strong>Customer:</strong> ${userEmail}</p>
          <p style="margin:4px 0;color:#D97706;"><strong>Payment:</strong> ${order.paymentMethod === "cod" ? "Cash on Delivery" : "Online Payment"}</p>
          <p style="margin:4px 0;color:#D97706;"><strong>Total:</strong> $${order.totalPrice}</p>
          <p style="margin:4px 0;color:#D97706;"><strong>Reason:</strong> ${order.cancelRequest.reason}</p>
        </div>
        <p style="color:#999;font-size:13px;">Please approve or reject this cancel request from the admin panel.</p>
      </div>
    `,
  });
};

// ── Cancel Approved — User ────────────────────────────────────
export const sendCancelApprovedUser = async (email, order) => {
  const isOnline  = order.paymentMethod === "online";
  const isRefunded = order.paymentStatus === "refunded";

  await transporter.sendMail({
    from:    `"MyApp" <${process.env.EMAIL_USER}>`,
    to:      email,
    subject: `Order Cancelled — #${order._id}`,
    html: `
      <div style="font-family:'Segoe UI',sans-serif;max-width:480px;margin:auto;padding:32px;background:#f9f9f9;border-radius:12px;border:1px solid #eee;">
        <h2 style="color:#DC2626;margin-bottom:8px;">Order Cancelled</h2>
        <p style="color:#555;font-size:15px;">Your cancel request has been approved.</p>

        <div style="background:#FEF2F2;padding:16px;border-radius:10px;margin:16px 0;">
          <p style="margin:4px 0;color:#DC2626;"><strong>Order ID:</strong> #${order._id}</p>
          <p style="margin:4px 0;color:#DC2626;"><strong>Total:</strong> $${order.totalPrice}</p>
          <p style="margin:4px 0;color:#DC2626;"><strong>Reason:</strong> ${order.cancelRequest.reason}</p>
        </div>

        ${isOnline && isRefunded ? `
        <div style="background:#ECFDF5;padding:16px;border-radius:10px;border-left:4px solid #059669;margin:16px 0;">
          <p style="margin:0 0 6px;color:#059669;font-size:15px;font-weight:600;">✅ Refund Processed Successfully!</p>
          <p style="margin:0;color:#059669;font-size:13px;">Your payment of <strong>$${order.totalPrice}</strong> has been refunded. It may take <strong>24-48 hours</strong> to reflect in your bank account.</p>
        </div>
        ` : ""}

        ${isOnline && !isRefunded ? `
        <div style="background:#FFF7ED;padding:16px;border-radius:10px;border-left:4px solid #D97706;margin:16px 0;">
          <p style="margin:0;color:#D97706;font-size:13px;">⚠️ Your payment refund is being processed. You will be notified once completed.</p>
        </div>
        ` : ""}

        <p style="color:#999;font-size:13px;">We are sorry for the inconvenience. We hope to serve you again!</p>
      </div>
    `,
  });
};

// ── Cancel Rejected — User ────────────────────────────────────
export const sendCancelRejectedUser = async (email, order) => {
  await transporter.sendMail({
    from:    `"MyApp" <${process.env.EMAIL_USER}>`,
    to:      email,
    subject: `Cancel Request Rejected — #${order._id}`,
    html: `
      <div style="font-family:'Segoe UI',sans-serif;max-width:480px;margin:auto;padding:32px;background:#f9f9f9;border-radius:12px;border:1px solid #eee;">
        <h2 style="color:#D97706;margin-bottom:8px;">Cancel Request Rejected</h2>
        <p style="color:#555;font-size:15px;">Unfortunately your cancel request has been rejected.</p>
        <div style="background:#FFFBEB;padding:16px;border-radius:10px;margin:16px 0;">
          <p style="margin:4px 0;color:#D97706;"><strong>Order ID:</strong> #${order._id}</p>
          <p style="margin:4px 0;color:#D97706;"><strong>Current Status:</strong> ${order.orderStatus.toUpperCase()}</p>
          <p style="margin:4px 0;color:#D97706;"><strong>Your Reason:</strong> ${order.cancelRequest.reason}</p>
        </div>
        <p style="color:#999;font-size:13px;">Your order will continue to be processed. Contact support if you have questions.</p>
      </div>
    `,
  });
};
