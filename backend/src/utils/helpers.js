/**
 * Standard success response
 */
export const successResponse = (data, message = 'Success') => {
  return {
    success: true,
    message,
    data
  };
};

/**
 * Standard error response
 */
export const errorResponse = (code, message, details = {}) => {
  return {
    success: false,
    error: {
      code,
      message,
      details
    }
  };
};

/**
 * Get usage limits based on subscription tier
 */
export const getUsageLimits = (tier) => {
  const limits = {
    free: {
      monthly: parseInt(process.env.FREE_TIER_MONTHLY_LIMIT) || 100,
      hourly: parseInt(process.env.FREE_TIER_HOURLY_LIMIT) || 10
    },
    starter: {
      monthly: parseInt(process.env.STARTER_TIER_MONTHLY_LIMIT) || 1000,
      hourly: parseInt(process.env.STARTER_TIER_HOURLY_LIMIT) || 100
    },
    pro: {
      monthly: parseInt(process.env.PRO_TIER_MONTHLY_LIMIT) || 5000,
      hourly: parseInt(process.env.PRO_TIER_HOURLY_LIMIT) || 500
    },
    business: {
      monthly: parseInt(process.env.BUSINESS_TIER_MONTHLY_LIMIT) || 20000,
      hourly: parseInt(process.env.BUSINESS_TIER_HOURLY_LIMIT) || 1000
    },
    enterprise: {
      monthly: 1000000, // Essentially unlimited
      hourly: 10000
    }
  };

  return limits[tier] || limits.free;
};

/**
 * Calculate days remaining in current month
 */
export const getDaysRemainingInMonth = () => {
  const now = new Date();
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return lastDay.getDate() - now.getDate();
};

/**
 * Get start of current month
 */
export const getStartOfMonth = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
};

/**
 * Get start of current hour
 */
export const getStartOfHour = () => {
  const now = new Date();
  now.setMinutes(0, 0, 0);
  return now;
};

/**
 * Format bytes to human readable
 */
export const formatBytes = (bytes, decimals = 2) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

/**
 * Async handler wrapper for routes
 */
export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Generate random API key
 */
export const generateApiKey = () => {
  const crypto = require('crypto');
  const prefix = 'sc_live_';
  const randomPart = crypto.randomBytes(32).toString('hex');
  return `${prefix}${randomPart}`;
};

/**
 * Mask API key for display
 */
export const maskApiKey = (key) => {
  if (!key || key.length < 12) return key;
  return `${key.substring(0, 12)}${'*'.repeat(key.length - 16)}${key.substring(key.length - 4)}`;
};

/**
 * Calculate percentage
 */
export const calculatePercentage = (used, total) => {
  if (total === 0) return 0;
  return Math.round((used / total) * 100);
};

/**
 * Sleep utility
 */
export const sleep = (ms) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};
