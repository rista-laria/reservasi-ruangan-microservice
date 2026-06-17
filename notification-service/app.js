const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5004;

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

app.use('/api/notifications', require('./routes/notificationRoutes'));

app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'Notification Service', database: process.env.DB_NAME });
});

app.listen(PORT, () => {
  console.log(`✅ Notification Service running on port ${PORT}`);
});