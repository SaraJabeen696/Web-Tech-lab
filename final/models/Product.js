const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price cannot be below 0'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Audio', 'Accessories', 'Wearables', 'Peripherals'],
    },
    image: {
      type: String,
      default: '/images/headphones.jpg',
    },
    description: {
      type: String,
      default: '',
    },
    stock: {
      type: Number,
      min: [0, 'Stock cannot be below 0'],
      default: 10,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);