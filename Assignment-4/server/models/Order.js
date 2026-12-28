const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [{
        productId: Number,
        name: String,
        color: String,
        quantity: Number,
        price: Number
    }],
    delivery: {
        name: String,
        email: String,
        phone: String,
        address: String
    },
    total: { type: Number, required: true, min: 0 }
}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);
