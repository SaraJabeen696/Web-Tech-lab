const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');

const router = express.Router();
const MAX_CART_QTY = 3; // Q = (N mod 5) + 3 = (0 mod 5) + 3 = 3

// GET / - Home page
router.get('/', async (req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.render('index', { products });
  } catch (err) {
    next(err);
  }
});

// GET /products/:id - Product detail page
router.get('/products/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).render('404', { message: 'Product not found' });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).render('404', { message: 'Product not found' });
    }

    const maxQty = Math.min(MAX_CART_QTY, product.stock > 0 ? product.stock : 1);
    res.render('product', { product, maxQty });
  } catch (err) {
    next(err);
  }
});

module.exports = router;