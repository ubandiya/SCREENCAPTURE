import express from 'express';
import { captureScreenshot, captureScreenshotGet } from '../controllers/screenshotController.js';
import { authenticateApiKey } from '../middleware/auth.js';
import { checkRateLimit, logUsage } from '../middleware/rateLimit.js';
import { validate, screenshotSchema, validateScreenshotQuery } from '../utils/validators.js';

const router = express.Router();

/**
 * @route   POST /api/v1/screenshot
 * @desc    Capture screenshot (POST with body)
 * @access  Private (API Key required)
 */
router.post(
  '/screenshot',
  authenticateApiKey,
  checkRateLimit,
  logUsage,
  validate(screenshotSchema),
  captureScreenshot
);

/**
 * @route   GET /api/v1/screenshot
 * @desc    Capture screenshot (GET with query params)
 * @access  Private (API Key required)
 */
router.get(
  '/screenshot',
  authenticateApiKey,
  checkRateLimit,
  logUsage,
  validateScreenshotQuery,
  captureScreenshotGet
);

export default router;
