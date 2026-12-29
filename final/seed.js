require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const products = [
  {
    name: 'Wireless Headphones',
    price: 4500,
    category: 'Audio',
    image: '/images/headphones.jpg',
    description: 'Over-ear wireless headphones with deep bass and 30-hour battery life.',
    stock: 10,
  },
  {
    name: 'Mechanical Keyboard',
    price: 6500,
    category: 'Peripherals',
    image: '/images/keyboard.jpg',
    description: 'RGB backlit mechanical gaming keyboard with tactile blue switches.',
    stock: 8,
  },
  {
    name: 'True Wireless Earbuds',
    price: 3200,
    category: 'Audio',
    image: '/images/earbuds.jpg',
    description: 'Compact noise-cancelling earbuds with fast charging case.',
    stock: 15,
  },
  {
    name: 'USB-C Hub',
    price: 2200,
    category: 'Accessories',
    image: '/images/usb.jpg',
    description: 'Multi-port USB-C adapter with HDMI, USB 3.0, and SD card reader.',
    stock: 12,
  },
  {
    name: '20000mAh Power Bank',
    price: 3800,
    category: 'Accessories',
    image: '/images/powerbank.jpeg',
    description: 'High-capacity fast charging power bank with dual USB output.',
    stock: 6,
  },
  {
    name: 'Bluetooth Speaker',
    price: 2900,
    category: 'Audio',
    image: '/images/bluetoothspeaker.webp',
    description: 'Portable waterproof Bluetooth speaker with crisp 360-degree sound.',
    stock: 0,
  },
  {
    name: 'Smart Watch Pro',
    price: 5500,
    category: 'Wearables',
    image: '/images/smartwatch.webp',
    description: 'Fitness tracking smartwatch with heart rate monitor and AMOLED display.',
    stock: 5,
  },
  {
    name: 'Wireless Mouse',
    price: 1800,
    category: 'Peripherals',
    image: '/images/mouse.jpeg',
    description: 'Ergonomic silent wireless mouse with adjustable DPI.',
    stock: 20,
  },
];

async function seedDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    await Product.deleteMany({});
    await Product.insertMany(products);

    console.log(`Seeded ${products.length} products successfully.`);
    process.exit(0);
  } catch (err) {
    console.error('MongoDB connection/seed error:', err.message);
    process.exit(1);
  }
}

seedDB();