import express from 'express';
import { register, login, getProfile, verifyToken } from '../controllers/authController.js';
import { authenticateJWT } from '../middleware/auth.js';
import { validate, registerSchema, loginSchema } from '../utils/validators.js';

const router = express.Router();

/**
 * @route   POST /api/v1/auth/register
 * @desc    Register new user
 * @access  Public
 */
router.post('/register', validate(registerSchema), register);

/**
 * @route   POST /api/v1/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post('/login', validate(loginSchema), login);

/**
 * @route   GET /api/v1/auth/profile
 * @desc    Get current user profile
 * @access  Private (JWT required)
 */
router.get('/profile', authenticateJWT, getProfile);

/**
 * @route   GET /api/v1/auth/verify
 * @desc    Verify JWT token
 * @access  Private (JWT required)
 */
router.get('/verify', authenticateJWT, verifyToken);

export default router;
