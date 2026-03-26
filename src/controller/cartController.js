import Cart from "../model/cartModel.js";
import Product from "../model/productModel.js";

// ── ADD TO CART ───────────────────────────────────────────────
export const addToCart = async (req, res) => {
    try {
        const { productId, quantity = 1 } = req.body;

        if (!productId)
            return res.status(400).json({ message: "Product ID is required" });

        const product = await Product.findById(productId);
        if (!product || !product.isActive)
            return res.status(404).json({ message: "Product not found" });

        if (product.stock < quantity)
            return res.status(400).json({ message: `Only ${product.stock} items in stock` });

        let cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
            cart = await Cart.create({
                user: req.user._id,
                items: [{ product: productId, quantity, price: product.price }],
            });
        } else {
            const itemIndex = cart.items.findIndex(
                (item) => item.product.toString() === productId
            );

            if (itemIndex > -1) {
                // Already cart mein hai — quantity update karo
                const newQty = cart.items[itemIndex].quantity + quantity;
                if (newQty > product.stock)
                    return res.status(400).json({ message: `Only ${product.stock} items in stock` });
                cart.items[itemIndex].quantity = newQty;
                cart.items[itemIndex].price = product.price;
            } else {
                cart.items.push({ product: productId, quantity, price: product.price });
            }
        }

        // Total calculate karo
        cart.totalPrice = cart.items.reduce(
            (total, item) => total + item.price * item.quantity, 0
        );

        await cart.save();
        await cart.populate("items.product", "name images price stock");

        res.status(200).json({ message: "Product added to cart", cart });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
};

// ── GET CART ──────────────────────────────────────────────────
export const getCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user._id })
            .populate("items.product", "name images price stock isActive");

        if (!cart || cart.items.length === 0)
            return res.status(200).json({ message: "Cart is empty", cart: null });

        res.status(200).json(cart);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
};

// ── UPDATE CART ITEM QUANTITY ─────────────────────────────────
export const updateCartItem = async (req, res) => {
    try {
        const { productId, quantity } = req.body;

        if (!productId || !quantity)
            return res.status(400).json({ message: "Product ID and quantity are required" });

        if (quantity < 1)
            return res.status(400).json({ message: "Quantity must be at least 1" });

        const product = await Product.findById(productId);
        if (!product)
            return res.status(404).json({ message: "Product not found" });

        if (quantity > product.stock)
            return res.status(400).json({ message: `Only ${product.stock} items in stock` });

        const cart = await Cart.findOne({ user: req.user._id });
        if (!cart)
            return res.status(404).json({ message: "Cart not found" });

        const itemIndex = cart.items.findIndex(
            (item) => item.product.toString() === productId
        );

        if (itemIndex === -1)
            return res.status(404).json({ message: "Product not in cart" });

        cart.items[itemIndex].quantity = quantity;
        cart.items[itemIndex].price = product.price;

        cart.totalPrice = cart.items.reduce(
            (total, item) => total + item.price * item.quantity, 0
        );

        await cart.save();
        await cart.populate("items.product", "name images price stock");

        res.status(200).json({ message: "Cart updated", cart });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
};

// ── REMOVE FROM CART ──────────────────────────────────────────
export const removeFromCart = async (req, res) => {
    try {
        const { productId } = req.params;

        const cart = await Cart.findOne({ user: req.user._id });
        if (!cart)
            return res.status(404).json({ message: "Cart not found" });

        cart.items = cart.items.filter(
            (item) => item.product.toString() !== productId
        );

        cart.totalPrice = cart.items.reduce(
            (total, item) => total + item.price * item.quantity, 0
        );

        await cart.save();
        await cart.populate("items.product", "name images price stock");

        res.status(200).json({ message: "Item removed from cart", cart });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
};

// ── CLEAR CART ────────────────────────────────────────────────
export const clearCart = async (req, res) => {
    try {
        await Cart.findOneAndDelete({ user: req.user._id });
        res.status(200).json({ message: "Cart cleared" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
};