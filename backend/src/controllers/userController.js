import { User, ApiKey, Usage, Subscription } from '../models/index.js';
import { successResponse, errorResponse, asyncHandler, getUsageLimits, getStartOfMonth, calculatePercentage } from '../utils/helpers.js';
import { Op } from 'sequelize';

/**
 * Get user profile with subscription details
 */
export const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.user.id, {
    include: [
      {
        model: Subscription,
        as: 'subscription'
      }
    ]
  });

  res.json(successResponse(user.toSafeObject()));
});

/**
 * Get all API keys for user
 */
export const getApiKeys = asyncHandler(async (req, res) => {
  const apiKeys = await ApiKey.findAll({
    where: { user_id: req.user.id },
    attributes: ['id', 'key', 'name', 'is_active', 'last_used_at', 'created_at'],
    order: [['created_at', 'DESC']]
  });

  res.json(successResponse(apiKeys));
});

/**
 * Create new API key
 */
export const createApiKey = asyncHandler(async (req, res) => {
  const { name } = req.body;

  // Check if user already has too many API keys (limit to 10)
  const existingCount = await ApiKey.count({
    where: { user_id: req.user.id, is_active: true }
  });

  if (existingCount >= 10) {
    return res.status(400).json(
      errorResponse('LIMIT_EXCEEDED', 'Maximum of 10 active API keys allowed')
    );
  }

  const apiKey = await ApiKey.create({
    user_id: req.user.id,
    name
  });

  res.status(201).json(
    successResponse({
      id: apiKey.id,
      key: apiKey.key,
      name: apiKey.name,
      is_active: apiKey.is_active,
      created_at: apiKey.created_at
    }, 'API key created successfully')
  );
});

/**
 * Delete (deactivate) API key
 */
export const deleteApiKey = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const apiKey = await ApiKey.findOne({
    where: { id, user_id: req.user.id }
  });

  if (!apiKey) {
    return res.status(404).json(
      errorResponse('NOT_FOUND', 'API key not found')
    );
  }

  // Soft delete - just deactivate
  await apiKey.update({ is_active: false });

  res.json(
    successResponse(null, 'API key deactivated successfully')
  );
});

/**
 * Get usage statistics
 */
export const getUsageStats = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  const limits = getUsageLimits(req.user.subscription_tier);

  // Monthly usage
  const monthlyUsage = await Usage.count({
    where: {
      user_id: req.user.id,
      created_at: {
        [Op.gte]: getStartOfMonth()
      }
    }
  });

  // Daily usage for chart (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const dailyUsage = await Usage.findAll({
    where: {
      user_id: req.user.id,
      created_at: {
        [Op.gte]: thirtyDaysAgo
      }
    },
    attributes: [
      [Usage.sequelize.fn('DATE', Usage.sequelize.col('created_at')), 'date'],
      [Usage.sequelize.fn('COUNT', '*'), 'count']
    ],
    group: [Usage.sequelize.fn('DATE', Usage.sequelize.col('created_at'))],
    order: [[Usage.sequelize.fn('DATE', Usage.sequelize.col('created_at')), 'ASC']],
    raw: true
  });

  // Recent activity (last 20)
  const recentActivity = await Usage.findAll({
    where: { user_id: req.user.id },
    include: [{
      model: ApiKey,
      as: 'apiKey',
      attributes: ['name']
    }],
    order: [['created_at', 'DESC']],
    limit: 20
  });

  // Success rate
  const totalRequests = await Usage.count({
    where: {
      user_id: req.user.id,
      created_at: {
        [Op.gte]: getStartOfMonth()
      }
    }
  });

  const successfulRequests = await Usage.count({
    where: {
      user_id: req.user.id,
      status_code: { [Op.between]: [200, 299] },
      created_at: {
        [Op.gte]: getStartOfMonth()
      }
    }
  });

  const successRate = totalRequests > 0
    ? Math.round((successfulRequests / totalRequests) * 100)
    : 0;

  res.json(successResponse({
    tier: req.user.subscription_tier,
    limits,
    current: {
      monthly: monthlyUsage,
      remaining: Math.max(0, limits.monthly - monthlyUsage),
      percentage: calculatePercentage(monthlyUsage, limits.monthly)
    },
    successRate,
    dailyUsage,
    recentActivity: recentActivity.map(usage => ({
      id: usage.id,
      endpoint: usage.endpoint,
      method: usage.method,
      status_code: usage.status_code,
      url_captured: usage.url_captured,
      response_time_ms: usage.response_time_ms,
      api_key_name: usage.apiKey?.name,
      created_at: usage.created_at
    }))
  }));
});

/**
 * Get dashboard overview
 */
export const getDashboardOverview = asyncHandler(async (req, res) => {
  const limits = getUsageLimits(req.user.subscription_tier);

  // Monthly usage
  const monthlyUsage = await Usage.count({
    where: {
      user_id: req.user.id,
      created_at: {
        [Op.gte]: getStartOfMonth()
      }
    }
  });

  // Today's usage
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const todayUsage = await Usage.count({
    where: {
      user_id: req.user.id,
      created_at: {
        [Op.gte]: todayStart
      }
    }
  });

  // API keys count
  const apiKeyCount = await ApiKey.count({
    where: {
      user_id: req.user.id,
      is_active: true
    }
  });

  res.json(successResponse({
    user: req.user.toSafeObject(),
    stats: {
      monthlyUsage,
      remainingCredits: Math.max(0, limits.monthly - monthlyUsage),
      todayUsage,
      apiKeyCount,
      tier: req.user.subscription_tier,
      limits
    }
  }));
});
