import express from 'express';
import { getAllUsers, getAdminStats, getRecentActivity } from '../controllers/adminController.js';
import { authenticateJWT, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// All admin routes require JWT and admin privileges
router.use(authenticateJWT, requireAdmin);

/**
 * @route   GET /api/v1/admin/users
 * @desc    Get all users with pagination
 * @access  Admin only
 */
router.get('/users', getAllUsers);

/**
 * @route   GET /api/v1/admin/stats
 * @desc    Get admin dashboard statistics
 * @access  Admin only
 */
router.get('/stats', getAdminStats);

/**
 * @route   GET /api/v1/admin/activity
 * @desc    Get recent activity
 * @access  Admin only
 */
router.get('/activity', getRecentActivity);

export default router;
