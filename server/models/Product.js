const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, required: true, enum: ['Flower', 'Edibles', 'Topicals'] },
  strain: { type: String, enum: ['Sativa', 'Indica', 'Hybrid'] },
  price: { type: Number, required: true },
  thcContent: { type: String, required: true },
  cbdContent: { type: String, default: '0%' },
  effects: [{ type: String }],
  weightOptions: [{ type: Number }],
  description: { type: String },
  image: { type: String },
  inStock: { type: Boolean, default: true },
  stock: { type: Number, default: 0 },
});

module.exports = mongoose.model('Product', productSchema);
