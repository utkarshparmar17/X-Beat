import express from 'express';
import Order from '../models/orderModel.js';
import User from '../models/userModel.js';
import Product from '../models/Product.js';
import Affiliate from '../models/affiliateModel.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// @desc    Get analytics data
// @route   GET /api/analytics
// @access  Private/Admin
router.get('/', protect, admin, async (req, res) => {
  try {
    // Get date ranges
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
    const yearAgo = new Date(today.getTime() - 365 * 24 * 60 * 60 * 1000);

    // Orders analytics
    const totalOrders = await Order.countDocuments();
    const todayOrders = await Order.countDocuments({ createdAt: { $gte: today } });
    const weekOrders = await Order.countDocuments({ createdAt: { $gte: weekAgo } });
    const monthOrders = await Order.countDocuments({ createdAt: { $gte: monthAgo } });
    const yearOrders = await Order.countDocuments({ createdAt: { $gte: yearAgo } });

    // Revenue analytics
    const totalRevenue = await Order.aggregate([
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);
    const todayRevenue = await Order.aggregate([
      { $match: { createdAt: { $gte: today } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);
    const weekRevenue = await Order.aggregate([
      { $match: { createdAt: { $gte: weekAgo } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);
    const monthRevenue = await Order.aggregate([
      { $match: { createdAt: { $gte: monthAgo } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);
    const yearRevenue = await Order.aggregate([
      { $match: { createdAt: { $gte: yearAgo } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);

    // Users analytics
    const totalUsers = await User.countDocuments();
    const todayUsers = await User.countDocuments({ createdAt: { $gte: today } });
    const weekUsers = await User.countDocuments({ createdAt: { $gte: weekAgo } });
    const monthUsers = await User.countDocuments({ createdAt: { $gte: monthAgo } });
    const yearUsers = await User.countDocuments({ createdAt: { $gte: yearAgo } });

    // Products analytics
    const totalProducts = await Product.countDocuments();

    // Affiliates analytics
    const totalAffiliates = await Affiliate.countDocuments();
    const pendingAffiliates = await Affiliate.countDocuments({ status: 'pending' });
    const approvedAffiliates = await Affiliate.countDocuments({ status: 'approved' });

    // Recent orders
    const recentOrders = await Order.find({})
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(10);

    // Top products
    const topProducts = await Order.aggregate([
      { $unwind: '$orderItems' },
      {
        $group: {
          _id: '$orderItems.product',
          totalSold: { $sum: '$orderItems.qty' },
          totalRevenue: { $sum: { $multiply: ['$orderItems.qty', '$orderItems.price'] } }
        }
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $project: {
          title: '$product.title',
          totalSold: 1,
          totalRevenue: 1
        }
      },
      { $sort: { totalSold: -1 } },
      { $limit: 10 }
    ]);

    // Monthly revenue chart data (last 12 months)
    const monthlyRevenue = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: yearAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          revenue: { $sum: '$totalPrice' },
          orders: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    // Payment method distribution
    const paymentMethods = await Order.aggregate([
      {
        $group: {
          _id: '$paymentMethod',
          count: { $sum: 1 },
          total: { $sum: '$totalPrice' }
        }
      }
    ]);

    res.json({
      summary: {
        orders: {
          total: totalOrders,
          today: todayOrders,
          week: weekOrders,
          month: monthOrders,
          year: yearOrders
        },
        revenue: {
          total: totalRevenue[0]?.total || 0,
          today: todayRevenue[0]?.total || 0,
          week: weekRevenue[0]?.total || 0,
          month: monthRevenue[0]?.total || 0,
          year: yearRevenue[0]?.total || 0
        },
        users: {
          total: totalUsers,
          today: todayUsers,
          week: weekUsers,
          month: monthUsers,
          year: yearUsers
        },
        products: {
          total: totalProducts
        },
        affiliates: {
          total: totalAffiliates,
          pending: pendingAffiliates,
          approved: approvedAffiliates
        }
      },
      recentOrders,
      topProducts,
      monthlyRevenue,
      paymentMethods
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;