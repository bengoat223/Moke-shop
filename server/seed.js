const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Product = require('./models/Product');
const User = require('./models/User');
const Order = require('./models/Order');
const Settings = require('./models/Settings');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/wshop';

const products = [
  // ─── FLOWER (4) ───────────────────────────────────────────
  {
    name: 'Blue Dream',
    type: 'Flower',
    strain: 'Hybrid',
    price: 54000,
    thcContent: '22%',
    cbdContent: '0.1%',
    effects: ['Relaxing', 'Euphoric'],
    weightOptions: [1, 3.5, 7, 14, 28],
    description: 'A classic hybrid known for its balanced full-body relaxation and gentle cerebral invigoration. Sweet berry aroma with smooth finish.',
    image: '',
    inStock: true,
  },
  {
    name: 'Sour Diesel',
    type: 'Flower',
    strain: 'Sativa',
    price: 67500,
    thcContent: '25%',
    cbdContent: '0.2%',
    effects: ['Energizing', 'Focus'],
    weightOptions: [1, 3.5, 7, 14, 28],
    description: 'A fast-acting sativa delivering energizing, dreamy effects with a distinct diesel aroma. Perfect for daytime use and creative projects.',
    image: '',
    inStock: true,
  },
  {
    name: 'OG Kush',
    type: 'Flower',
    strain: 'Indica',
    price: 63000,
    thcContent: '20%',
    cbdContent: '0.3%',
    effects: ['Sleep Aid', 'Relaxing'],
    weightOptions: [1, 3.5, 7, 14, 28],
    description: 'One of the most popular strains worldwide. Known for stress-relieving and sleep-promoting properties with earthy, pine notes.',
    image: '',
    inStock: true,
  },
  {
    name: 'Girl Scout Cookies',
    type: 'Flower',
    strain: 'Hybrid',
    price: 72000,
    thcContent: '28%',
    cbdContent: '0.1%',
    effects: ['Euphoric', 'Creative'],
    weightOptions: [1, 3.5, 7, 14, 28],
    description: 'A potent hybrid with sweet and earthy cookie flavor. Delivers powerful full-body effects with a lasting cerebral buzz.',
    image: '',
    inStock: true,
  },

  // ─── EDIBLES (4) ──────────────────────────────────────────
  {
    name: 'Gummy Bears (10pk)',
    type: 'Edibles',
    strain: 'Hybrid',
    price: 112500,
    thcContent: '100mg',
    cbdContent: '10mg',
    effects: ['Relaxing', 'Euphoric'],
    weightOptions: [],
    description: 'Delicious assorted gummy bears, 10mg THC per piece. Start low, go slow. Lab-tested for consistent dosing.',
    image: '',
    inStock: true,
  },
  {
    name: 'Dark Chocolate Bar',
    type: 'Edibles',
    strain: 'Indica',
    price: 135000,
    thcContent: '200mg',
    cbdContent: '0mg',
    effects: ['Sleep Aid', 'Relaxing'],
    weightOptions: [],
    description: 'Premium dark chocolate infused with 200mg THC total. Break into 10 squares for 20mg per dose. Rich cocoa flavor.',
    image: '',
    inStock: true,
  },
  {
    name: 'THC Tincture',
    type: 'Edibles',
    strain: 'Sativa',
    price: 157500,
    thcContent: '500mg',
    cbdContent: '0mg',
    effects: ['Energizing', 'Focus'],
    weightOptions: [],
    description: 'Sublingual tincture with 500mg THC per bottle. Fast-acting with precise dropper dosing. Effects in 15-30 minutes.',
    image: '',
    inStock: true,
  },
  {
    name: 'Fruit Chews (20pk)',
    type: 'Edibles',
    strain: 'Hybrid',
    price: 99000,
    thcContent: '50mg',
    cbdContent: '25mg',
    effects: ['Creative', 'Euphoric'],
    weightOptions: [],
    description: 'Assorted fruit-flavored chews with balanced THC:CBD ratio. 2.5mg THC per piece — great for microdosing.',
    image: '',
    inStock: true,
  },

  // ─── TOPICALS (4) ─────────────────────────────────────────
  {
    name: 'CBD Relief Balm',
    type: 'Topicals',
    strain: 'Hybrid',
    price: 180000,
    thcContent: '1%',
    cbdContent: '15%',
    effects: ['Pain Relief', 'Relaxing'],
    weightOptions: [],
    description: 'Topical balm with 15% CBD and 1% THC for targeted relief. Apply directly to sore muscles and joints. Non-psychoactive.',
    image: '',
    inStock: true,
  },
  {
    name: 'Cooling Muscle Gel',
    type: 'Topicals',
    strain: 'Sativa',
    price: 171000,
    thcContent: '3%',
    cbdContent: '10%',
    effects: ['Pain Relief', 'Energizing'],
    weightOptions: [],
    description: 'Fast-acting menthol gel infused with sativa-derived cannabis. Ideal for post-workout recovery and active lifestyles.',
    image: '',
    inStock: true,
  },
  {
    name: 'CBD Recovery Lotion',
    type: 'Topicals',
    strain: 'Indica',
    price: 157500,
    thcContent: '0.5%',
    cbdContent: '20%',
    effects: ['Pain Relief', 'Sleep Aid'],
    weightOptions: [],
    description: 'Rich, moisturizing lotion with 20% CBD and indica-derived terpenes. Apply before bed for overnight muscle recovery.',
    image: '',
    inStock: true,
  },
  {
    name: 'Healing Salve',
    type: 'Topicals',
    strain: 'Hybrid',
    price: 189000,
    thcContent: '2%',
    cbdContent: '12%',
    effects: ['Pain Relief', 'Relaxing'],
    weightOptions: [],
    description: 'All-purpose healing salve with beeswax base. Combines THC and CBD for deep, lasting relief from chronic pain.',
    image: '',
    inStock: true,
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    await Order.deleteMany({});
    console.log('Cleared existing orders');

    await Product.deleteMany({});
    console.log('Cleared existing products');

    await User.deleteMany({});
    console.log('Cleared existing users');

    await Settings.deleteMany({});
    console.log('Cleared existing settings');

    await Product.insertMany(products);
    console.log(`Seeded ${products.length} products`);

    const hashedPassword = await bcrypt.hash('admin123', 10);
    const admin = await User.create({
      name: 'Admin',
      email: 'admin@wshop.com',
      password: hashedPassword,
      role: 'admin',
    });
    console.log(`Seeded admin user: ${admin.email}`);

    await Settings.create({});
    console.log('Seeded default settings');

    await mongoose.disconnect();
    console.log('Done!');
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
