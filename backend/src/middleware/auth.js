import jwt from 'jsonwebtoken';
import { User, ApiKey } from '../models/index.js';
import { errorResponse } from '../utils/helpers.js';

/**
 * JWT Authentication Middleware (for web dashboard)
 */
export const authenticateJWT = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json(
        errorResponse('UNAUTHORIZED', 'Authentication token required')
      );
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Fetch user from database
      const user = await User.findByPk(decoded.userId);

      if (!user) {
        return res.status(401).json(
          errorResponse('UNAUTHORIZED', 'User not found')
        );
      }

      // Attach user to request
      req.user = user;
      next();
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json(
          errorResponse('TOKEN_EXPIRED', 'Authentication token has expired')
        );
      }

      return res.status(401).json(
        errorResponse('INVALID_TOKEN', 'Invalid authentication token')
      );
    }
  } catch (error) {
    return res.status(500).json(
      errorResponse('INTERNAL_ERROR', 'Authentication failed')
    );
  }
};

/**
 * API Key Authentication Middleware (for API endpoints)
 */
export const authenticateApiKey = async (req, res, next) => {
  try {
    const apiKey = req.headers['x-api-key'];

    if (!apiKey) {
      return res.status(401).json(
        errorResponse('INVALID_API_KEY', 'API key is required. Provide it in X-API-Key header.')
      );
    }

    // Find API key in database
    const apiKeyRecord = await ApiKey.findOne({
      where: { key: apiKey, is_active: true },
      include: [{
        model: User,
        as: 'user',
        required: true
      }]
    });

    if (!apiKeyRecord) {
      return res.status(401).json(
        errorResponse('INVALID_API_KEY', 'Invalid or inactive API key')
      );
    }

    // Update last used timestamp (async, don't wait)
    apiKeyRecord.update({ last_used_at: new Date() }).catch(err => {
      console.error('Failed to update API key last_used_at:', err);
    });

    // Attach user and API key to request
    req.user = apiKeyRecord.user;
    req.apiKey = apiKeyRecord;

    next();
  } catch (error) {
    console.error('API Key authentication error:', error);
    return res.status(500).json(
      errorResponse('INTERNAL_ERROR', 'Authentication failed')
    );
  }
};

/**
 * Admin Only Middleware
 */
export const requireAdmin = async (req, res, next) => {
  if (!req.user) {
    return res.status(401).json(
      errorResponse('UNAUTHORIZED', 'Authentication required')
    );
  }

  if (!req.user.is_admin) {
    return res.status(403).json(
      errorResponse('FORBIDDEN', 'Admin access required')
    );
  }

  next();
};

/**
 * Generate JWT token
 */
export const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};
