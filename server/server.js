import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB, isDBReady } from './config/db.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import authRoutes from './routes/authRoutes.js';
import crmRoutes from './routes/crmRoutes.js';
import Product from './models/Product.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
// Allow all origins so the Vercel frontend can connect smoothly
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// Request Logger in Dev
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.path}`);
  next();
});

// Clean up any previously seeded dummy products from MongoDB
const cleanDummyProducts = async () => {
  try {
    if (isDBReady()) {
      // Remove any previously seeded dummy items
      const dummyNames = [
        "The Royal Rajputana Red Roses",
        "Sisodiya Grand Crimson Fifty",
        "The Daily Dawn Dozen",
        "The Sovereign Hundred Roses",
        "Sacred Red Rose Petals (1 kg)",
        "Florist Direct Crate (200 Stems)",
        "Estate Wholesale Lot (500 Stems)",
        "Rajputana Crimson & Handcrafted Brass Urn"
      ];
      const result = await Product.deleteMany({ name: { $in: dummyNames } });
      if (result.deletedCount > 0) {
        console.log(`🧹 Removed ${result.deletedCount} dummy seeded products from MongoDB.`);
      }
      const count = await Product.countDocuments();
      console.log(`✨ MongoDB has ${count} genuine products. Manage products via Admin Dashboard (/admin).`);
    }
  } catch (error) {
    console.error('Clean notice:', error.message);
  }
};

// API Routes
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/crm', crmRoutes);

// Health & System Info
app.get('/api/health', async (req, res) => {
  const prodCount = isDBReady() ? await Product.countDocuments().catch(() => 0) : 0;
  res.json({
    status: 'online',
    farm: 'Sisodiya Farm Roses',
    location: 'Dungarpur, Rajasthan, India',
    dailyCapacity: '500 – 1,000 Roses',
    database: isDBReady() ? 'Connected (MongoDB)' : 'In-Memory Mode',
    productsCount: prodCount,
    timestamp: new Date(),
  });
});

// Return JSON for any unmatched /api/* route instead of Express default HTML 404
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
  });
});

// JSON error handler for API errors
app.use((err, req, res, next) => {
  if (req.originalUrl.startsWith('/api')) {
    return res.status(err.status || 500).json({
      success: false,
      message: err.message || 'Internal server error',
    });
  }
  return next(err);
});

// Root welcome endpoint
app.get('/', (req, res) => {
  res.send(`
    <html>
      <head><title>Sisodiya Farm Roses API</title></head>
      <body style="font-family: Georgia, serif; background: #faf7f2; color: #132820; padding: 40px; text-align: center;">
        <h1 style="color: #83142e; font-size: 36px; margin-bottom: 8px;">Sisodiya Farm Roses API</h1>
        <p style="font-size: 18px; color: #68513e;">Backend Server Active • Dungarpur, Rajasthan, India</p>
        <p style="color: #254b3c; font-weight: bold;">Daily Harvest Capacity: 500 – 1,000 Red Roses</p>
        <div style="margin-top: 24px; padding: 20px; background: #fff; border-radius: 12px; display: inline-block; border: 1px solid #decab1; text-align: left;">
          <p><strong>Clean API Endpoints (Zero Mock Data):</strong></p>
          <ul>
            <li><code>GET /api/products</code> - Catalog of genuine roses</li>
            <li><code>GET /api/orders</code> - Retail & wholesale orders</li>
            <li><code>POST /api/orders</code> - Place new order</li>
            <li><code>POST /api/admin/login</code> - Farm owner portal authentication</li>
            <li><code>GET /api/health</code> - System & DB status</li>
          </ul>
        </div>
      </body>
    </html>
  `);
});

// Start Server
const startServer = async () => {
  // Connect to MongoDB using process.env.MONGO_URI
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/sisodiya_farm_roses';
  await connectDB(mongoUri);
  await cleanDummyProducts();

  app.listen(PORT, () => {
    console.log(`\n======================================================`);
    console.log(`🌹 Sisodiya Farm Roses Backend Server (Render Ready)`);
    console.log(`📍 Origin: Dungarpur, Rajasthan, India (500–1000 daily roses)`);
    console.log(`🚀 API Running on: http://localhost:${PORT}`);
    console.log(`📋 Health Check:   http://localhost:${PORT}/api/health`);
    console.log(`🌿 Database URI:   ${process.env.MONGO_URI ? 'Connected via process.env.MONGO_URI' : 'Defaulting to local mongodb://127.0.0.1:27017/sisodiya_farm_roses'}`);
    console.log(`🔑 Admin PIN:      ${process.env.ADMIN_PIN || '1234'}`);
    console.log(`======================================================\n`);
  });
};

startServer();
