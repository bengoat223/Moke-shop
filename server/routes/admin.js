const express = require('express');
const { authenticate, requireAdmin } = require('../middleware/auth');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

const router = express.Router();

router.get('/orders', authenticate, requireAdmin, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.patch('/orders/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { status, paymentStatus } = req.body;
    const update = {};
    if (status) update.status = status;
    if (paymentStatus) update.paymentStatus = paymentStatus;

    const order = await Order.findByIdAndUpdate(req.params.id, update, { new: true })
      .populate('user', 'name email phone');
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json({ order });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/users', authenticate, requireAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/users/:id/orders', authenticate, requireAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    const orders = await Order.find({ user: req.params.id }).sort({ createdAt: -1 });
    res.json({ user, orders });
  } catch (err) {
    console.error('User orders fetch error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/users/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    if (user.role === 'admin') {
      return res.status(400).json({ error: 'Cannot delete admin accounts' });
    }
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    console.error('User delete error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/products', authenticate, requireAdmin, async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json({ products });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/products', authenticate, requireAdmin, async (req, res) => {
  try {
    const { name, type, strain, price, thcContent, cbdContent, effects, weightOptions, description, image, inStock } = req.body;
    if (!name || !type || price === undefined) {
      return res.status(400).json({ error: 'Name, type, and price are required' });
    }
    const product = await Product.create({
      name,
      type,
      strain: strain || '',
      price: Number(price),
      thcContent: thcContent || '',
      cbdContent: cbdContent || '0%',
      effects: effects || [],
      weightOptions: weightOptions || [],
      description: description || '',
      image: image || '',
      inStock: inStock !== undefined ? inStock : true,
    });
    res.status(201).json({ product });
  } catch (err) {
    console.error('Product creation error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/products/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { name, type, strain, price, thcContent, cbdContent, effects, weightOptions, description, image, inStock } = req.body;
    const update = {};
    if (name !== undefined) update.name = name;
    if (type !== undefined) update.type = type;
    if (strain !== undefined) update.strain = strain;
    if (price !== undefined) update.price = Number(price);
    if (thcContent !== undefined) update.thcContent = thcContent;
    if (cbdContent !== undefined) update.cbdContent = cbdContent;
    if (effects !== undefined) update.effects = effects;
    if (weightOptions !== undefined) update.weightOptions = weightOptions;
    if (description !== undefined) update.description = description;
    if (image !== undefined) update.image = image;
    if (inStock !== undefined) update.inStock = inStock;

    const product = await Product.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ product });
  } catch (err) {
    console.error('Product update error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/orders/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json({ message: 'Order deleted' });
  } catch (err) {
    console.error('Order delete error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/products/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ message: 'Product deleted' });
  } catch (err) {
    console.error('Product delete error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
