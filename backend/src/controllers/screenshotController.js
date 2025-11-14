import screenshotService from '../services/screenshotService.js';
import { successResponse, errorResponse, asyncHandler } from '../utils/helpers.js';

/**
 * Capture screenshot (POST)
 */
export const captureScreenshot = asyncHandler(async (req, res) => {
  const { url, format, width, height, fullPage, device, quality, delay } = req.body;

  try {
    const result = await screenshotService.captureScreenshot(url, {
      format,
      width,
      height,
      fullPage,
      device,
      quality,
      delay
    });

    // Set appropriate content type
    const contentTypes = {
      png: 'image/png',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      pdf: 'application/pdf',
      webp: 'image/webp'
    };

    res.setHeader('Content-Type', contentTypes[format] || 'image/png');
    res.setHeader('Content-Length', result.screenshot.length);
    res.setHeader('X-Screenshot-Size', result.size);
    res.setHeader('X-Credits-Used', 1);
    res.setHeader('X-Remaining-Monthly', req.usageInfo.limits.monthly - req.usageInfo.monthlyUsed - 1);

    res.send(result.screenshot);
  } catch (error) {
    console.error('Screenshot capture error:', error);

    // Handle specific errors
    if (error.message.includes('Invalid URL')) {
      return res.status(400).json(
        errorResponse('INVALID_URL', error.message)
      );
    }

    if (error.message.includes('localhost') || error.message.includes('internal')) {
      return res.status(400).json(
        errorResponse('BLOCKED_URL', error.message)
      );
    }

    if (error.message.includes('timeout')) {
      return res.status(408).json(
        errorResponse('TIMEOUT', error.message)
      );
    }

    if (error.message.includes('load')) {
      return res.status(400).json(
        errorResponse('LOAD_FAILED', error.message)
      );
    }

    return res.status(500).json(
      errorResponse('SCREENSHOT_FAILED', 'Failed to capture screenshot. Please try again.')
    );
  }
});

/**
 * Capture screenshot (GET - for simple browser requests)
 */
export const captureScreenshotGet = asyncHandler(async (req, res) => {
  // Use query parameters for GET request
  const options = { ...req.query };
  req.body = options;

  // Call the POST handler
  return captureScreenshot(req, res);
});
