const express = require("express");
const Product = require("../models/Product");
const Order = require("../models/Order");
const auth = require("../middleware/auth");
const router = express.Router();


router.post("/", auth, async (req, res) => {
    const { cart, delivery } = req.body || {};
    if (!Array.isArray(cart) || cart.length === 0 || cart.length > 100)
        return res.status(400).json({ message: "Add at least one product to your cart." });

    if (!delivery || typeof delivery.name !== "string" || delivery.name.trim().length < 2 ||
        delivery.name.length > 100 || typeof delivery.email !== "string" ||
        delivery.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(delivery.email.trim()) ||
        typeof delivery.phone !== "string" || delivery.phone.length > 25 ||
        !/^(?:03\d{9}|\+923\d{9})$/.test(delivery.phone.replace(/[ -]/g, "")) ||
        typeof delivery.address !== "string" || delivery.address.trim().length < 5 ||
        delivery.address.length > 500) {
        return res.status(400).json({ message: "Enter valid delivery details." });
    }

    const items = [];
    for (const item of cart) {
        if (!item || !Number.isSafeInteger(item.id) || item.id < 1 ||
            !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99)
            return res.status(400).json({ message: "Invalid product or quantity (1-99 allowed)." });
        const product = await Product.findOne({ id: item.id });
        if (!product) return res.status(404).json({ message: "A cart product no longer exists." });
        const color = item.id === 1 ? (item.color || "black") : "";
        if (item.id === 1 && !["black", "white", "blue"].includes(color))
            return res.status(400).json({ message: "Invalid headphone color." });

        items.push({ productId: product.id, name: product.name,
            price: product.price, quantity: item.quantity, color });
    }
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order = await Order.create({
        user: req.user._id, items, total,
        delivery: { name: delivery.name.trim(), email: delivery.email.trim(),
            phone: delivery.phone.replace(/[ -]/g, ""), address: delivery.address.trim() }
    });
    res.status(201).json({ message: "Order placed successfully!", orderId: order._id, total });
});

module.exports = router;
