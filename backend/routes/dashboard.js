// routes/dashboard.js — Admin Dashboard Stats
const express = require('express');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { protect } = require('../middleware/auth');
const router = express.Router();

// GET /api/dashboard/stats — Dashboard overview
router.get('/stats', protect, async (req, res) => {
  try {
    const [
      totalProducts, activeProducts, outOfStock,
      totalOrders, newOrders, confirmedOrders,
      totalRevenue, todayOrders
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Product.countDocuments({ stock: 0 }),
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: 'new' }),
      Order.countDocuments({ orderStatus: 'confirmed' }),
      Order.aggregate([
        { $match: { paymentStatus: 'paid' } },
        { $group: { _id: null, total: { $sum: '$finalAmount' } } }
      ]),
      Order.countDocuments({
        createdAt: { $gte: new Date(new Date().setHours(0,0,0,0)) }
      })
    ]);

    // Category breakdown
    const categoryStats = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 }, totalStock: { $sum: '$stock' } } }
    ]);

    // Recent orders
    const recentOrders = await Order.find()
      .sort('-createdAt')
      .limit(5)
      .select('orderNumber customer.name finalAmount orderStatus createdAt paymentMethod');

    // Monthly revenue (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyRevenue = await Order.aggregate([
      { $match: { paymentStatus: 'paid', createdAt: { $gte: sixMonthsAgo } } },
      { $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        revenue: { $sum: '$finalAmount' },
        orders: { $sum: 1 }
      }},
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({
      success: true,
      stats: {
        products: { total: totalProducts, active: activeProducts, outOfStock },
        orders: { total: totalOrders, new: newOrders, confirmed: confirmedOrders, today: todayOrders },
        revenue: totalRevenue[0]?.total || 0
      },
      categoryStats,
      recentOrders,
      monthlyRevenue
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/dashboard/inventory — Low stock alerts
router.get('/inventory', protect, async (req, res) => {
  try {
    const lowStock = await Product.find({ stock: { $gt: 0, $lte: 5 }, isActive: true })
      .select('name category stock price images')
      .sort('stock');

    const outOfStock = await Product.find({ stock: 0, isActive: true })
      .select('name category price images')
      .sort('-updatedAt');

    res.json({ success: true, lowStock, outOfStock });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
