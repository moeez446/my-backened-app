import Order from "../model/orderModel.js";
import Cart from "../model/cartModel.js";
import Product from "../model/productModel.js";
import ShippingForm from "../model/shippingFormModel.js";
import Stripe from "stripe";
import {
  sendOrderPlacedUser,
  sendOrderPlacedAdmin,
  sendOrderStatusUpdate,
} from "../utils/sendEmail.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// ── PLACE ORDER — COD ─────────────────────────────────────────
export const placeOrderCOD = async (req, res) => {
  try {
    const { shippingInfo } = req.body;

    const { name, phone, address, city, state, country, zipCode } = shippingInfo || {};
    if (!name || !phone || !address || !city || !state || !country || !zipCode)
      return res.status(400).json({ message: "All shipping fields are required" });

    const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");

    if (!cart || cart.items.length === 0)
      return res.status(400).json({ message: "Cart is empty" });

    for (const item of cart.items) {
      if (!item.product.isActive)
        return res.status(400).json({ message: `${item.product.name} is no longer available` });
      if (item.product.stock < item.quantity)
        return res.status(400).json({ message: `Insufficient stock for ${item.product.name}` });
    }

    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.product._id, { $inc: { stock: -item.quantity } });
    }

    const order = await Order.create({
      user: req.user._id,
      items: cart.items.map((item) => ({ product: item.product._id, quantity: item.quantity, price: item.price })),
      shippingInfo,
      totalPrice: cart.totalPrice,
      paymentMethod: "cod",
      paymentStatus: "pending",
      orderStatus: "placed",
    });

    // ── Shipping form auto save ───────────────────────────────
    await ShippingForm.create({
      user: req.user._id,
      name, phone, address, city, state, country, zipCode,
    });

    await Cart.findOneAndDelete({ user: req.user._id });
    await sendOrderPlacedUser(req.user.email, order);
    await sendOrderPlacedAdmin(order, req.user.email);

    res.status(201).json({ message: "Order placed successfully!", order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── PLACE ORDER — ONLINE ──────────────────────────────────────
export const placeOrderOnline = async (req, res) => {
  try {
    const { shippingInfo, stripeToken } = req.body;

    const { name, phone, address, city, state, country, zipCode } = shippingInfo || {};
    if (!name || !phone || !address || !city || !state || !country || !zipCode)
      return res.status(400).json({ message: "All shipping fields are required" });

    if (!stripeToken)
      return res.status(400).json({ message: "Payment token is required" });

    const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");

    if (!cart || cart.items.length === 0)
      return res.status(400).json({ message: "Cart is empty" });

    for (const item of cart.items) {
      if (!item.product.isActive)
        return res.status(400).json({ message: `${item.product.name} is no longer available` });
      if (item.product.stock < item.quantity)
        return res.status(400).json({ message: `Insufficient stock for ${item.product.name}` });
    }

    const charge = await stripe.charges.create({
      amount: Math.round(cart.totalPrice * 100),
      currency: "usd",
      source: stripeToken,
      description: `Order by ${req.user.email}`,
    });

    if (charge.status !== "succeeded")
      return res.status(400).json({ message: "Payment failed" });

    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.product._id, { $inc: { stock: -item.quantity } });
    }

    const order = await Order.create({
      user: req.user._id,
      items: cart.items.map((item) => ({ product: item.product._id, quantity: item.quantity, price: item.price })),
      shippingInfo,
      totalPrice: cart.totalPrice,
      paymentMethod: "online",
      paymentStatus: "paid",
      orderStatus: "confirmed",
      stripePaymentIntentId: charge.id,
    });

    // ── Shipping form auto save ───────────────────────────────
    await ShippingForm.create({
      user: req.user._id,
      name, phone, address, city, state, country, zipCode,
    });

    await Cart.findOneAndDelete({ user: req.user._id });
    await sendOrderPlacedUser(req.user.email, order);
    await sendOrderPlacedAdmin(order, req.user.email);

    res.status(201).json({ message: "Order placed and payment successful!", order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── GET MY ORDERS — User with status filter ───────────────────
export const getMyOrders = async (req, res) => {
  try {
    const validStatuses = ["placed", "confirmed", "shipped", "delivered", "cancelled"];
    const { status } = req.query;

    const filter = { user: req.user._id };
    if (status) {
      if (!validStatuses.includes(status))
        return res.status(400).json({ message: "Invalid status. Use: placed, confirmed, shipped, delivered, cancelled" });
      filter.orderStatus = status;
    }

    const orders = await Order.find(filter)
      .populate("items.product", "name images price")
      .sort({ createdAt: -1 });

    res.status(200).json({ total: orders.length, orders });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── GET SINGLE ORDER — User ───────────────────────────────────
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate("items.product", "name images price");

    if (!order)
      return res.status(404).json({ message: "Order not found" });

    res.status(200).json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── DELETE MULTIPLE ORDERS — User ────────────────────────────
export const deleteMyOrders = async (req, res) => {
  try {
    const { orderIds } = req.body;

    if (!orderIds || !Array.isArray(orderIds) || orderIds.length === 0)
      return res.status(400).json({ message: "Please provide an array of order IDs" });

    const orders = await Order.find({ _id: { $in: orderIds }, user: req.user._id });

    if (orders.length === 0)
      return res.status(404).json({ message: "No matching orders found" });

    const nonDeletable = orders.filter(
      (o) => !["delivered", "cancelled"].includes(o.orderStatus)
    );

    if (nonDeletable.length > 0) {
      return res.status(400).json({
        message: "Only delivered or cancelled orders can be deleted",
        nonDeletableOrders: nonDeletable.map((o) => ({ id: o._id, status: o.orderStatus })),
      });
    }

    const result = await Order.deleteMany({ _id: { $in: orderIds }, user: req.user._id });

    res.status(200).json({ message: `${result.deletedCount} order(s) deleted successfully` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── GET ALL ORDERS — Admin with full filters ──────────────────
// GET /api/orders/admin/all
// Query params:
//   ?orderStatus=placed|confirmed|shipped|delivered|cancelled
//   ?paymentStatus=pending|paid|failed
//   ?paymentMethod=cod|online
export const getAllOrdersAdmin = async (req, res) => {
  try {
    const validOrderStatuses   = ["placed", "confirmed", "shipped", "delivered", "cancelled"];
    const validPaymentStatuses = ["pending", "paid", "failed"];
    const validPaymentMethods  = ["cod", "online"];

    const { orderStatus, paymentStatus, paymentMethod } = req.query;

    const filter = {};

    // ── orderStatus filter ────────────────────────────────────
    if (orderStatus) {
      if (!validOrderStatuses.includes(orderStatus))
        return res.status(400).json({
          message: "Invalid orderStatus. Use: placed, confirmed, shipped, delivered, cancelled",
        });
      filter.orderStatus = orderStatus;
    }

    // ── paymentStatus filter ──────────────────────────────────
    if (paymentStatus) {
      if (!validPaymentStatuses.includes(paymentStatus))
        return res.status(400).json({
          message: "Invalid paymentStatus. Use: pending, paid, failed",
        });
      filter.paymentStatus = paymentStatus;
    }

    // ── paymentMethod filter ──────────────────────────────────
    if (paymentMethod) {
      if (!validPaymentMethods.includes(paymentMethod))
        return res.status(400).json({
          message: "Invalid paymentMethod. Use: cod, online",
        });
      filter.paymentMethod = paymentMethod;
    }

    const orders = await Order.find(filter)
      .populate("user", "firstName lastName email")
      .populate("items.product", "name images price category")
      .sort({ createdAt: -1 });

    res.status(200).json({ total: orders.length, orders });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── UPDATE ORDER STATUS — Admin ───────────────────────────────
export const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;
    const validStatuses = ["placed", "confirmed", "shipped", "delivered", "cancelled"];

    if (!orderStatus || !validStatuses.includes(orderStatus))
      return res.status(400).json({ message: "Invalid order status" });

    const order = await Order.findById(req.params.id).populate("user", "email");
    if (!order)
      return res.status(404).json({ message: "Order not found" });

    if (order.paymentMethod === "cod" && orderStatus === "delivered")
      order.paymentStatus = "paid";

    if (order.paymentMethod === "cod" && orderStatus === "cancelled")
      order.paymentStatus = "failed";

    order.orderStatus = orderStatus;
    await order.save();

    await sendOrderStatusUpdate(order.user.email, order);

    res.status(200).json({ message: "Order status updated", order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── DELETE MULTIPLE ORDERS — Admin ───────────────────────────
export const deleteOrdersAdmin = async (req, res) => {
  try {
    const { orderIds } = req.body;

    if (!orderIds || !Array.isArray(orderIds) || orderIds.length === 0)
      return res.status(400).json({ message: "Please provide an array of order IDs" });

    const orders = await Order.find({ _id: { $in: orderIds } });

    if (orders.length === 0)
      return res.status(404).json({ message: "No matching orders found" });

    const result = await Order.deleteMany({ _id: { $in: orderIds } });

    res.status(200).json({ message: `${result.deletedCount} order(s) deleted successfully` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};