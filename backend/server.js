// =============================================
// TAJ TEXTILES — MAIN SERVER
// =============================================
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();

// ── SECURITY MIDDLEWARE ──────────────────────
app.use(helmet());
app.use(morgan('dev'));

// Rate limiting — prevents spam
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100
});
app.use('/api/', limiter);

// ── CORS — Allow frontend to talk to backend ─
app.use(cors({
  origin: [
    process.env.FRONTEND_URL,
    'http://localhost:3000',
    'http://127.0.0.1:5500'
  ],
  credentials: true
}));

// ── BODY PARSER ──────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── DATABASE CONNECTION ──────────────────────
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB Connected Successfully'))
  .catch(err => {
    console.error('❌ MongoDB Connection Error:', err.message);
    process.exit(1);
  });

// ── ROUTES ───────────────────────────────────
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders',   require('./routes/orders'));
app.use('/api/contact',  require('./routes/contact'));
app.use('/api/payment',  require('./routes/payment'));
app.use('/api/dashboard',require('./routes/dashboard'));

// ── HEALTH CHECK ─────────────────────────────
app.get('/', (req, res) => {
  res.json({
    status: 'running',
    message: 'Taj Textiles API is live!',
    version: '1.0.0'
  });
});

// ── 404 HANDLER ──────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ── ERROR HANDLER ────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// ── START SERVER ─────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Taj Textiles Server running on port ${PORT}`);
  console.log(`📧 Admin: ${process.env.ADMIN_EMAIL}`);
});

module.exports = app;
