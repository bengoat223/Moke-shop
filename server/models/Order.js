const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: String,
    type: String,
    strain: { type: String, default: '' },
    weight: Number,
    quantity: Number,
    price: Number,
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: { type: [orderItemSchema], required: true },
  subtotal: { type: Number, required: true },
  total: { type: Number, required: true },
  fulfillment: { type: String, enum: ['pickup', 'delivery'], required: true },
  address: { type: String, default: '' },
  timeSlot: { type: String, default: '' },
  paymentMethod: { type: String, enum: ['kbzpay', 'cash'], required: true },
  paymentStatus: { type: String, enum: ['pending', 'confirmed', 'failed'], default: 'pending' },
  status: { type: String, enum: ['pending', 'confirmed', 'completed', 'cancelled'], default: 'pending' },
  paymentScreenshot: { type: String, default: '' },
});

orderSchema.set('timestamps', true);

module.exports = mongoose.model('Order', orderSchema);
