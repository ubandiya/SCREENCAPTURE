import express from 'express';
import stripeService from '../services/stripeService.js';
import { authenticateJWT } from '../middleware/auth.js';
import { successResponse, errorResponse, asyncHandler } from '../utils/helpers.js';

const router = express.Router();

/**
 * @route   POST /api/v1/billing/create-checkout
 * @desc    Create Stripe checkout session
 * @access  Private (JWT)
 */
router.post('/create-checkout', authenticateJWT, asyncHandler(async (req, res) => {
  const { priceId } = req.body;

  if (!priceId) {
    return res.status(400).json(
      errorResponse('MISSING_PRICE_ID', 'Price ID is required')
    );
  }

  const session = await stripeService.createCheckoutSession(req.user.id, priceId);

  res.json(successResponse(session, 'Checkout session created'));
}));

/**
 * @route   POST /api/v1/billing/portal
 * @desc    Create customer portal session
 * @access  Private (JWT)
 */
router.post('/portal', authenticateJWT, asyncHandler(async (req, res) => {
  const portal = await stripeService.createPortalSession(req.user.id);

  res.json(successResponse(portal, 'Portal session created'));
}));

/**
 * @route   POST /api/v1/billing/webhook
 * @desc    Handle Stripe webhook events
 * @access  Public (Stripe)
 */
router.post('/webhook', express.raw({ type: 'application/json' }), asyncHandler(async (req, res) => {
  const signature = req.headers['stripe-signature'];

  try {
    const event = stripeService.verifyWebhookSignature(req.body, signature);
    await stripeService.handleWebhook(event);

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return res.status(400).json(
      errorResponse('WEBHOOK_ERROR', error.message)
    );
  }
}));

export default router;
