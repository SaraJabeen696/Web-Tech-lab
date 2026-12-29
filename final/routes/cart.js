const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');

const router = express.Router();

// Personal numbers for FA24-BCS-100 (N = 0)
const MAX_QTY = 3;       // Q = (0 mod 5) + 3 = 3
const FREE_SHIPPING = 0; // T = 0 * 100 = 0

// GET /cart - View cart
router.get('/', async (req, res, next) => {
  try {
    const cart = req.session.cart || [];
    if (cart.length === 0) {
      return res.render('cart', {
        items: [],
        subtotal: 0,
        shipping: 0,
        isFreeShipping: true,
        amountForFreeShipping: 0,
        grandTotal: 0,
        freeShippingThreshold: FREE_SHIPPING,
      });
    }

    const productIds = cart.map((item) => item.productId);
    const products = await Product.find({ _id: { $in: productIds } });
    const productMap = new Map(products.map((p) => [p._id.toString(), p]));

    const validCart = [];
    const items = [];
    let removedDeleted = false;

    for (const entry of cart) {
      const product = productMap.get(entry.productId);
      if (!product) {
        removedDeleted = true;
        continue;
      }
      const lineTotal = product.price * entry.qty;
      validCart.push(entry);
      items.push({
        product,
        qty: entry.qty,
        lineTotal,
        maxAllowed: Math.min(MAX_QTY, product.stock),
      });
    }

    if (removedDeleted) {
      req.session.cart = validCart;
      req.flash('error', 'One or more products were removed because they are no longer available.');
    }

    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
    const isFreeShipping = subtotal >= FREE_SHIPPING;
    const shipping = isFreeShipping ? 0 : 200;
    const amountForFreeShipping = isFreeShipping ? 0 : FREE_SHIPPING - subtotal;
    const grandTotal = subtotal + shipping;

    res.render('cart', {
      items,
      subtotal,
      shipping,
      isFreeShipping,
      amountForFreeShipping,
      grandTotal,
      freeShippingThreshold: FREE_SHIPPING,
    });
  } catch (err) {
    next(err);
  }
});

// POST /cart/add/:id - Add product to cart
router.post('/add/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const backUrl = req.get('Referrer') || '/';

    if (!mongoose.Types.ObjectId.isValid(id)) {
      req.flash('error', 'Invalid product.');
      return res.redirect(backUrl);
    }

    const product = await Product.findById(id);
    if (!product) {
      req.flash('error', 'Product not found.');
      return res.redirect(backUrl);
    }

    if (product.stock <= 0) {
      req.flash('error', `${product.name} is out of stock.`);
      return res.redirect(backUrl);
    }

    const requestedQty = parseInt(req.body.qty, 10) || 1;
    if (!req.session.cart) req.session.cart = [];

    const existing = req.session.cart.find((item) => item.productId === id);
    const currentQty = existing ? existing.qty : 0;
    const newQty = currentQty + requestedQty;
    const limit = Math.min(MAX_QTY, product.stock);

    if (newQty > limit) {
      req.flash(
        'error',
        `Cannot add more than ${limit} of ${product.name} (max limit: ${MAX_QTY}, available stock: ${product.stock}).`
      );
      return res.redirect(backUrl);
    }

    if (existing) {
      existing.qty = newQty;
    } else {
      req.session.cart.push({ productId: id, qty: requestedQty });
    }

    req.flash('success', `${product.name} added to cart`);
    res.redirect(backUrl);
  } catch (err) {
    next(err);
  }
});

// POST /cart/update/:id - Update quantity
router.post('/update/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const newQty = parseInt(req.body.qty, 10);

    if (!req.session.cart) req.session.cart = [];

    if (isNaN(newQty) || newQty <= 0) {
      req.session.cart = req.session.cart.filter((item) => item.productId !== id);
      req.flash('success', 'Item removed from cart.');
      return res.redirect('/cart');
    }

    const product = await Product.findById(id);
    if (!product) {
      req.session.cart = req.session.cart.filter((item) => item.productId !== id);
      req.flash('error', 'Product is no longer available and was removed from your cart.');
      return res.redirect('/cart');
    }

    const limit = Math.min(MAX_QTY, product.stock);
    if (newQty > limit) {
      req.flash(
        'error',
        `Quantity for ${product.name} cannot exceed ${limit} (max limit: ${MAX_QTY}, stock: ${product.stock}).`
      );
      return res.redirect('/cart');
    }

    const existing = req.session.cart.find((item) => item.productId === id);
    if (existing) {
      existing.qty = newQty;
      req.flash('success', 'Cart updated.');
    }

    res.redirect('/cart');
  } catch (err) {
    next(err);
  }
});

// POST /cart/remove/:id - Remove item
router.post('/remove/:id', (req, res) => {
  const { id } = req.params;
  if (req.session.cart) {
    req.session.cart = req.session.cart.filter((item) => item.productId !== id);
  }
  req.flash('success', 'Item removed from cart.');
  res.redirect('/cart');
});

// POST /cart/clear - Clear entire cart
router.post('/clear', (req, res) => {
  req.session.cart = [];
  req.flash('success', 'Cart cleared.');
  res.redirect('/cart');
});

module.exports = router;