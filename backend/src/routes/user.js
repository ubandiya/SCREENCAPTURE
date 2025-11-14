import express from 'express';
import {
  getUserProfile,
  getApiKeys,
  createApiKey,
  deleteApiKey,
  getUsageStats,
  getDashboardOverview
} from '../controllers/userController.js';
import { authenticateJWT } from '../middleware/auth.js';
import { validate, apiKeySchema } from '../utils/validators.js';

const router = express.Router();

/**
 * @route   GET /api/v1/user/profile
 * @desc    Get user profile with subscription details
 * @access  Private (JWT)
 */
router.get('/profile', authenticateJWT, getUserProfile);

/**
 * @route   GET /api/v1/user/dashboard
 * @desc    Get dashboard overview
 * @access  Private (JWT)
 */
router.get('/dashboard', authenticateJWT, getDashboardOverview);

/**
 * @route   GET /api/v1/user/api-keys
 * @desc    Get all API keys
 * @access  Private (JWT)
 */
router.get('/api-keys', authenticateJWT, getApiKeys);

/**
 * @route   POST /api/v1/user/api-keys
 * @desc    Create new API key
 * @access  Private (JWT)
 */
router.post('/api-keys', authenticateJWT, validate(apiKeySchema), createApiKey);

/**
 * @route   DELETE /api/v1/user/api-keys/:id
 * @desc    Delete (deactivate) API key
 * @access  Private (JWT)
 */
router.delete('/api-keys/:id', authenticateJWT, deleteApiKey);

/**
 * @route   GET /api/v1/user/usage
 * @desc    Get usage statistics
 * @access  Private (JWT)
 */
router.get('/usage', authenticateJWT, getUsageStats);

export default router;
