import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { pool } from './db.js';
import dropsRouter from './routes/drops.js';
import productsRouter from './routes/products.js';

dotenv.config();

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

// Drops API
app.use('/api/drops', dropsRouter);
app.use('/api', productsRouter);

app.listen(PORT, () => {
  console.log(`ODD Admin API running at http://localhost:${PORT}`);
});