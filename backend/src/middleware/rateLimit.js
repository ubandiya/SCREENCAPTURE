import { createClient } from 'redis';
import { Usage } from '../models/index.js';
import { errorResponse, getUsageLimits, getStartOfMonth, getStartOfHour } from '../utils/helpers.js';
import { Op } from 'sequelize';

// Redis client
let redisClient = null;

// Initialize Redis client
export const initRedis = async () => {
  if (redisClient) return redisClient;

  try {
    redisClient = createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379'
    });

    redisClient.on('error', (err) => {
      console.error('Redis Client Error:', err);
    });

    await redisClient.connect();
    console.log('✓ Redis connected');
    return redisClient;
  } catch (error) {
    console.error('✗ Redis connection failed:', error);
    // Continue without Redis (fallback to database)
    return null;
  }
};

/**
 * Check if user has exceeded their rate limits
 */
export const checkRateLimit = async (req, res, next) => {
  try {
    const user = req.user;
    const apiKey = req.apiKey;

    if (!user) {
      return res.status(401).json(
        errorResponse('UNAUTHORIZED', 'Authentication required')
      );
    }

    const tier = user.subscription_tier || 'free';
    const limits = getUsageLimits(tier);

    // Check monthly limit
    const monthlyUsage = await Usage.count({
      where: {
        user_id: user.id,
        created_at: {
          [Op.gte]: getStartOfMonth()
        }
      }
    });

    if (monthlyUsage >= limits.monthly) {
      return res.status(429).json(
        errorResponse(
          'MONTHLY_LIMIT_EXCEEDED',
          `Monthly limit of ${limits.monthly} screenshots exceeded. Upgrade your plan or wait until next month.`,
          {
            limit: limits.monthly,
            used: monthlyUsage,
            resetsAt: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1)
          }
        )
      );
    }

    // Check hourly limit using Redis (with database fallback)
    let hourlyUsage = 0;
    const hourlyKey = `ratelimit:${user.id}:${new Date().getHours()}`;

    try {
      if (redisClient && redisClient.isOpen) {
        hourlyUsage = await redisClient.get(hourlyKey) || 0;
        hourlyUsage = parseInt(hourlyUsage);
      } else {
        // Fallback to database
        hourlyUsage = await Usage.count({
          where: {
            user_id: user.id,
            created_at: {
              [Op.gte]: getStartOfHour()
            }
          }
        });
      }
    } catch (error) {
      console.error('Rate limit check error:', error);
      // Fallback to database
      hourlyUsage = await Usage.count({
        where: {
          user_id: user.id,
          created_at: {
            [Op.gte]: getStartOfHour()
          }
        }
      });
    }

    if (hourlyUsage >= limits.hourly) {
      return res.status(429).json(
        errorResponse(
          'RATE_LIMIT_EXCEEDED',
          `Hourly rate limit of ${limits.hourly} requests exceeded. Please try again later.`,
          {
            limit: limits.hourly,
            used: hourlyUsage,
            resetsAt: new Date(new Date().setHours(new Date().getHours() + 1, 0, 0, 0))
          }
        )
      );
    }

    // Increment hourly counter in Redis
    try {
      if (redisClient && redisClient.isOpen) {
        await redisClient.setEx(hourlyKey, 3600, hourlyUsage + 1);
      }
    } catch (error) {
      console.error('Redis increment error:', error);
    }

    // Attach usage info to request
    req.usageInfo = {
      tier,
      limits,
      monthlyUsed: monthlyUsage,
      hourlyUsed: hourlyUsage
    };

    next();
  } catch (error) {
    console.error('Rate limit middleware error:', error);
    return res.status(500).json(
      errorResponse('INTERNAL_ERROR', 'Rate limit check failed')
    );
  }
};

/**
 * Log API usage to database
 */
export const logUsage = async (req, res, next) => {
  const startTime = Date.now();

  // Store original send function
  const originalSend = res.send;

  // Override send function to log after response
  res.send = function (data) {
    const responseTime = Date.now() - startTime;

    // Log usage asynchronously (don't wait)
    if (req.user && req.apiKey) {
      Usage.create({
        user_id: req.user.id,
        api_key_id: req.apiKey.id,
        endpoint: req.path,
        method: req.method,
        status_code: res.statusCode,
        credits_used: 1,
        url_captured: req.body?.url || req.query?.url || null,
        response_time_ms: responseTime,
        error_message: res.statusCode >= 400 ? data : null
      }).catch(err => {
        console.error('Failed to log usage:', err);
      });
    }

    // Call original send
    originalSend.call(this, data);
  };

  next();
};

// Cleanup function
export const closeRedis = async () => {
  if (redisClient && redisClient.isOpen) {
    await redisClient.quit();
    console.log('✓ Redis disconnected');
  }
};
