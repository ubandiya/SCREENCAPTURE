import { User, Usage, Subscription } from '../models/index.js';
import { successResponse, asyncHandler } from '../utils/helpers.js';
import { Op } from 'sequelize';
import sequelize from '../config/database.js';

/**
 * Get all users with stats
 */
export const getAllUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50, tier, status } = req.query;

  const where = {};
  if (tier) where.subscription_tier = tier;
  if (status) where.subscription_status = status;

  const users = await User.findAndCountAll({
    where,
    attributes: ['id', 'email', 'name', 'subscription_tier', 'subscription_status', 'created_at'],
    include: [
      {
        model: Subscription,
        as: 'subscription',
        attributes: ['tier', 'status', 'current_period_end']
      }
    ],
    limit: parseInt(limit),
    offset: (parseInt(page) - 1) * parseInt(limit),
    order: [['created_at', 'DESC']]
  });

  res.json(successResponse({
    users: users.rows,
    pagination: {
      total: users.count,
      page: parseInt(page),
      pages: Math.ceil(users.count / parseInt(limit))
    }
  }));
});

/**
 * Get admin dashboard statistics
 */
export const getAdminStats = asyncHandler(async (req, res) => {
  // Total users
  const totalUsers = await User.count();

  // Users by tier
  const usersByTier = await User.findAll({
    attributes: [
      'subscription_tier',
      [sequelize.fn('COUNT', '*'), 'count']
    ],
    group: ['subscription_tier'],
    raw: true
  });

  // Total screenshots (all time)
  const totalScreenshots = await Usage.count();

  // Screenshots this month
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const screenshotsThisMonth = await Usage.count({
    where: {
      created_at: {
        [Op.gte]: startOfMonth
      }
    }
  });

  // Active subscriptions
  const activeSubscriptions = await Subscription.count({
    where: {
      status: 'active'
    }
  });

  // Revenue (mock - would need actual Stripe data)
  const paidUsers = await User.count({
    where: {
      subscription_tier: {
        [Op.in]: ['starter', 'pro', 'business', 'enterprise']
      },
      subscription_status: 'active'
    }
  });

  // Estimate MRR based on tiers
  const tierPricing = {
    starter: 29,
    pro: 79,
    business: 199,
    enterprise: 499
  };

  const revenueByTier = await User.findAll({
    attributes: [
      'subscription_tier',
      [sequelize.fn('COUNT', '*'), 'count']
    ],
    where: {
      subscription_tier: {
        [Op.in]: ['starter', 'pro', 'business', 'enterprise']
      },
      subscription_status: 'active'
    },
    group: ['subscription_tier'],
    raw: true
  });

  let estimatedMRR = 0;
  revenueByTier.forEach(tier => {
    estimatedMRR += parseInt(tier.count) * (tierPricing[tier.subscription_tier] || 0);
  });

  // New users this week
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  const newUsersThisWeek = await User.count({
    where: {
      created_at: {
        [Op.gte]: oneWeekAgo
      }
    }
  });

  // Average response time
  const avgResponseTime = await Usage.findOne({
    attributes: [
      [sequelize.fn('AVG', sequelize.col('response_time_ms')), 'avg_response_time']
    ],
    where: {
      created_at: {
        [Op.gte]: startOfMonth
      }
    },
    raw: true
  });

  // Success rate
  const totalRequests = await Usage.count({
    where: {
      created_at: {
        [Op.gte]: startOfMonth
      }
    }
  });

  const successfulRequests = await Usage.count({
    where: {
      status_code: {
        [Op.between]: [200, 299]
      },
      created_at: {
        [Op.gte]: startOfMonth
      }
    }
  });

  const successRate = totalRequests > 0
    ? Math.round((successfulRequests / totalRequests) * 100)
    : 0;

  res.json(successResponse({
    overview: {
      totalUsers,
      paidUsers,
      activeSubscriptions,
      totalScreenshots,
      screenshotsThisMonth,
      newUsersThisWeek,
      estimatedMRR,
      avgResponseTime: Math.round(avgResponseTime?.avg_response_time || 0),
      successRate
    },
    usersByTier: usersByTier.reduce((acc, tier) => {
      acc[tier.subscription_tier] = parseInt(tier.count);
      return acc;
    }, {})
  }));
});

/**
 * Get recent activity
 */
export const getRecentActivity = asyncHandler(async (req, res) => {
  const { limit = 50 } = req.query;

  const recentActivity = await Usage.findAll({
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['email', 'subscription_tier']
      }
    ],
    order: [['created_at', 'DESC']],
    limit: parseInt(limit)
  });

  res.json(successResponse(recentActivity));
});
