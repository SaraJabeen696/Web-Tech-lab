const Product = require("./models/Product");


const products = [
  {
    "id": 1,
    "name": "Wireless Headphones",
    "price": 7499,
    "image": "/images/headphones.jpg",
    "description": "Experience the freedom of wireless audio with our premium headphones. Enjoy crystal-clear sound, long battery life, and a comfortable fit for all-day listening."
  },
  {
    "id": 2,
    "name": "Earbuds",
    "price": 20000,
    "image": "/images/earbuds.jpg",
    "description": "Explore the Earbuds in the TechNest accessories collection."
  },
  {
    "id": 3,
    "name": "Smartwatch",
    "price": 150000,
    "image": "/images/smartwatch.webp",
    "description": "Explore the Smartwatch in the TechNest accessories collection."
  },
  {
    "id": 4,
    "name": "Mouse",
    "price": 3499,
    "image": "/images/mouse.jpeg",
    "description": "Explore the Mouse in the TechNest accessories collection."
  },
  {
    "id": 5,
    "name": "Charger",
    "price": 2499,
    "image": "/images/charger.jpg",
    "description": "Explore the Charger in the TechNest accessories collection."
  },
  {
    "id": 6,
    "name": "Power Bank",
    "price": 1999,
    "image": "/images/powerbank.jpeg",
    "description": "Explore the Power Bank in the TechNest accessories collection."
  },
  {
    "id": 7,
    "name": "Bluetooth Speaker",
    "price": 49999,
    "image": "/images/bluetoothspeaker.webp",
    "description": "Explore the Bluetooth Speaker in the TechNest accessories collection."
  },
  {
    "id": 8,
    "name": "USB-C Hub",
    "price": 1999,
    "image": "/images/usb.jpg",
    "description": "Explore the USB-C Hub in the TechNest accessories collection."
  }
];

async function seedProducts() {
  for (const product of products) {
    await Product.updateOne({ id: product.id }, { $setOnInsert: product }, { upsert: true });
  }
}
module.exports = seedProducts;
