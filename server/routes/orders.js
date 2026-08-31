const express = require('express');
const multer = require('multer');
const path = require('path');
const { authenticate, requireAdmin } = require('../middleware/auth');
const Order = require('../models/Order');
const Product = require('../models/Product');

const router = express.Router();

const storage = multer.diskStorage({
  destination: path.join(__dirname, '..', 'uploads'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `receipt-${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

function generateOrderNumber() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `W-2024${num}`;
}

router.post('/', authenticate, upload.single('paymentScreenshot'), async (req, res) => {
  try {
    const { items, subtotal, total, fulfillment, address, timeSlot, paymentMethod } = req.body;
    if (!items || !items.length) {
      return res.status(400).json({ error: 'No items in order' });
    }
    if (!fulfillment || !paymentMethod) {
      return res.status(400).json({ error: 'Fulfillment and payment method are required' });
    }
    if (fulfillment === 'delivery' && !address) {
      return res.status(400).json({ error: 'Delivery address is required' });
    }

    const parsedItems = typeof items === 'string' ? JSON.parse(items) : items;

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: req.user.id,
      items: parsedItems,
      subtotal: Number(subtotal),
      total: Number(total),
      fulfillment,
      address: address || '',
      timeSlot: timeSlot || '',
      paymentMethod,
      paymentStatus: paymentMethod === 'kbzpay' ? 'pending' : 'pending',
      paymentScreenshot: req.file ? req.file.filename : '',
    });

    res.status(201).json({ order });
  } catch (err) {
    console.error('Order creation error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/mine', authenticate, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.patch('/:id/status', authenticate, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!status || !allowed.includes(status)) {
      return res.status(400).json({ error: `Status must be one of: ${allowed.join(', ')}` });
    }
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true },
    ).populate('user', 'name email phone');
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json({ order });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.patch('/:id/cancel', authenticate, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.status !== 'pending') {
      return res.status(400).json({ error: 'Order cannot be cancelled - it is already confirmed or completed' });
    }

    for (const item of order.items) {
      await Product.findByIdAndUpdate(
        item.productId,
        { $inc: { stock: item.quantity } },
        { new: true },
      );
    }

    order.status = 'cancelled';
    await order.save();

    res.json({ order, message: 'Order cancelled successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
