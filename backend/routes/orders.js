// routes/orders.js
const express = require('express');
const Order = require('../models/Order');
const nodemailer = require('nodemailer');
const { protect } = require('../middleware/auth');
const router = express.Router();

// Email transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
});

// Helper: Send order notification email to admin
const sendOrderEmail = async (order) => {
  const itemsList = order.items.map(i =>
    `• ${i.productName} x${i.quantity} (${i.size || 'N/A'}) — ₹${i.subtotal}`
  ).join('\n');

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: process.env.ADMIN_EMAIL,
    subject: `🛍️ New Order #${order.orderNumber} — Taj Textiles`,
    text: `
New Order Received!

Order #: ${order.orderNumber}
Customer: ${order.customer.name}
Phone: ${order.customer.phone}
Email: ${order.customer.email || 'Not provided'}

Items:
${itemsList}

Total: ₹${order.finalAmount}
Payment: ${order.paymentMethod}
Status: ${order.paymentStatus}

Order placed at: ${new Date().toLocaleString('en-IN')}
    `
  });
};

// ── PUBLIC ROUTES ─────────────────────────────

// POST /api/orders — Create new order (WhatsApp/Online)
router.post('/', async (req, res) => {
  try {
    const order = await Order.create(req.body);

    // Send email notification to admin
    try { await sendOrderEmail(order); } catch (e) { console.log('Email error:', e.message); }

    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      orderNumber: order.orderNumber,
      order
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// GET /api/orders/track/:orderNumber — Customer order tracking
router.get('/track/:orderNumber', async (req, res) => {
  try {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber })
      .select('orderNumber orderStatus paymentStatus customer.name finalAmount createdAt items');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── ADMIN ROUTES (Protected) ──────────────────

// GET /api/orders — Get all orders (admin)
router.get('/', protect, async (req, res) => {
  try {
    const { status, page = 1, limit = 20, search } = req.query;
    const query = {};
    if (status) query.orderStatus = status;
    if (search) query['customer.phone'] = { $regex: search, $options: 'i' };

    const total = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .sort('-createdAt')
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    res.json({ success: true, total, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/orders/:id — Single order (admin)
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.product', 'name images');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/orders/:id/status — Update order status
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const { orderStatus, paymentStatus } = req.body;
    const update = {};
    if (orderStatus) update.orderStatus = orderStatus;
    if (paymentStatus) update.paymentStatus = paymentStatus;

    const order = await Order.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    res.json({ success: true, message: 'Order updated', order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
