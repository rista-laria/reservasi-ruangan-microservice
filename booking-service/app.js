const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5003;

app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

app.use('/api/bookings', require('./routes/bookingRoutes'));

app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'Booking Service', database: process.env.DB_NAME });
});

app.listen(PORT, () => {
  console.log(`✅ Booking Service running on port ${PORT}`);
});