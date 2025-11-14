import { User, ApiKey } from '../models/index.js';
import { generateToken } from '../middleware/auth.js';
import { successResponse, errorResponse, asyncHandler } from '../utils/helpers.js';

/**
 * Register new user
 */
export const register = asyncHandler(async (req, res) => {
  const { email, password, name } = req.body;

  // Check if user already exists
  const existingUser = await User.findOne({ where: { email } });
  if (existingUser) {
    return res.status(409).json(
      errorResponse('USER_EXISTS', 'An account with this email already exists')
    );
  }

  // Create user
  const user = await User.create({
    email,
    password_hash: password, // Will be hashed by beforeCreate hook
    name,
    subscription_tier: 'free',
    subscription_status: 'active'
  });

  // Create default API key
  const apiKey = await ApiKey.create({
    user_id: user.id,
    name: 'Default API Key'
  });

  // Generate JWT token
  const token = generateToken(user.id);

  // Send welcome email (async, don't wait)
  // emailService.sendWelcomeEmail(user.email, user.name).catch(console.error);

  res.status(201).json(
    successResponse({
      user: user.toSafeObject(),
      apiKey: {
        id: apiKey.id,
        key: apiKey.key,
        name: apiKey.name
      },
      token
    }, 'Account created successfully')
  );
});

/**
 * Login user
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Find user
  const user = await User.findOne({ where: { email } });
  if (!user) {
    return res.status(401).json(
      errorResponse('INVALID_CREDENTIALS', 'Invalid email or password')
    );
  }

  // Verify password
  const isValidPassword = await user.comparePassword(password);
  if (!isValidPassword) {
    return res.status(401).json(
      errorResponse('INVALID_CREDENTIALS', 'Invalid email or password')
    );
  }

  // Generate token
  const token = generateToken(user.id);

  res.json(
    successResponse({
      user: user.toSafeObject(),
      token
    }, 'Login successful')
  );
});

/**
 * Get current user profile
 */
export const getProfile = asyncHandler(async (req, res) => {
  res.json(
    successResponse(req.user.toSafeObject())
  );
});

/**
 * Verify token (for frontend to check if token is still valid)
 */
export const verifyToken = asyncHandler(async (req, res) => {
  res.json(
    successResponse({
      valid: true,
      user: req.user.toSafeObject()
    })
  );
});
