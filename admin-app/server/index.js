import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { pool } from './db.js';
import dropsRouter from './routes/drops.js';
import productsRouter from './routes/products.js';
import activityRouter from './routes/activity.js';
import recommendationsRouter from './routes/recommendations.js';
import shopifyProductsRouter from './routes/shopify-products.js';
import authRouter from './routes/auth.js';
import { verifyShopifySession } from './middleware/verify-shopify-session.js';
import { resolveShopifyStore } from './middleware/resolve-shopify-store.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:5174',
  ],
}));

app.use(express.json());

// Database health check
app.get('/api/db-health', async (req, res) => {
  try {
    await pool.query('SELECT 1');

    res.json({
      status: 'success',
      message: 'ODD Admin is connected to MySQL!',
    });
  } catch (error) {
    console.error('Database connection failed:', error.message);

    res.status(500).json({
      status: 'error',
      message: 'Unable to connect to MySQL.',
    });
  }
});

// Shopify authentication
app.use('/api/auth', authRouter);

// Protected Shopify API routes
const requireShopifyStore = [
  verifyShopifySession,
  resolveShopifyStore,
];

app.use('/api/drops', ...requireShopifyStore, dropsRouter);
app.use('/api', ...requireShopifyStore, productsRouter);
app.use('/api/activity', ...requireShopifyStore, activityRouter);
app.use('/api/recommendations', ...requireShopifyStore, recommendationsRouter);
app.use('/api/shopify', ...requireShopifyStore, shopifyProductsRouter);

// Start server
app.listen(PORT, () => {
  console.log(`ODD Admin API running at http://localhost:${PORT}`);
});