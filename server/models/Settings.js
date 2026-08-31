const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  kbzPayName: { type: String, default: 'Tun Lin Aung' },
  kbzPayPhone: { type: String, default: '09969469818' },
  kbzPayQRCodeUrl: { type: String, default: '/kpay.JPG' },
  kbzPayInstructions: {
    type: String,
    default: 'Please transfer the total amount via KBZ Pay to the above number after placing your order.',
  },
});

settingsSchema.set('timestamps', true);

settingsSchema.statics.getSettings = async function () {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({});
  }
  return settings;
};

module.exports = mongoose.model('Settings', settingsSchema);
