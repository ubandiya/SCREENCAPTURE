import Stripe from 'stripe';
import { User, Subscription } from '../models/index.js';
import dotenv from 'dotenv';

dotenv.config();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

class StripeService {
  /**
   * Create checkout session for subscription
   */
  async createCheckoutSession(userId, priceId) {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Create or get Stripe customer
      let customerId = user.stripe_customer_id;

      if (!customerId) {
        const customer = await stripe.customers.create({
          email: user.email,
          metadata: {
            userId: user.id
          }
        });
        customerId = customer.id;

        await user.update({ stripe_customer_id: customerId });
      }

      // Create checkout session
      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        payment_method_types: ['card'],
        line_items: [
          {
            price: priceId,
            quantity: 1
          }
        ],
        mode: 'subscription',
        success_url: `${process.env.FRONTEND_URL}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.FRONTEND_URL}/pricing`,
        metadata: {
          userId: user.id
        }
      });

      return {
        sessionId: session.id,
        url: session.url
      };
    } catch (error) {
      console.error('Stripe checkout error:', error);
      throw error;
    }
  }

  /**
   * Create customer portal session
   */
  async createPortalSession(userId) {
    try {
      const user = await User.findByPk(userId);
      if (!user || !user.stripe_customer_id) {
        throw new Error('No active subscription found');
      }

      const session = await stripe.billingPortal.sessions.create({
        customer: user.stripe_customer_id,
        return_url: `${process.env.FRONTEND_URL}/dashboard`
      });

      return {
        url: session.url
      };
    } catch (error) {
      console.error('Stripe portal error:', error);
      throw error;
    }
  }

  /**
   * Handle webhook events
   */
  async handleWebhook(event) {
    try {
      switch (event.type) {
        case 'checkout.session.completed':
          await this.handleCheckoutComplete(event.data.object);
          break;

        case 'customer.subscription.updated':
          await this.handleSubscriptionUpdate(event.data.object);
          break;

        case 'customer.subscription.deleted':
          await this.handleSubscriptionDeleted(event.data.object);
          break;

        case 'invoice.payment_failed':
          await this.handlePaymentFailed(event.data.object);
          break;

        default:
          console.log(`Unhandled event type: ${event.type}`);
      }
    } catch (error) {
      console.error('Webhook handler error:', error);
      throw error;
    }
  }

  /**
   * Handle successful checkout
   */
  async handleCheckoutComplete(session) {
    const userId = session.metadata.userId;
    const subscriptionId = session.subscription;

    // Get subscription details from Stripe
    const stripeSubscription = await stripe.subscriptions.retrieve(subscriptionId);

    // Determine tier from price ID
    const tier = this.getTierFromPriceId(stripeSubscription.items.data[0].price.id);

    // Update or create subscription record
    const [subscription] = await Subscription.upsert({
      user_id: userId,
      stripe_subscription_id: subscriptionId,
      stripe_price_id: stripeSubscription.items.data[0].price.id,
      tier,
      status: stripeSubscription.status,
      current_period_start: new Date(stripeSubscription.current_period_start * 1000),
      current_period_end: new Date(stripeSubscription.current_period_end * 1000)
    });

    // Update user
    await User.update(
      {
        subscription_tier: tier,
        subscription_status: stripeSubscription.status
      },
      { where: { id: userId } }
    );

    console.log(`✓ Subscription created for user ${userId}: ${tier}`);
  }

  /**
   * Handle subscription update
   */
  async handleSubscriptionUpdate(stripeSubscription) {
    const subscription = await Subscription.findOne({
      where: { stripe_subscription_id: stripeSubscription.id }
    });

    if (!subscription) {
      console.log('Subscription not found:', stripeSubscription.id);
      return;
    }

    const tier = this.getTierFromPriceId(stripeSubscription.items.data[0].price.id);

    await subscription.update({
      tier,
      status: stripeSubscription.status,
      current_period_start: new Date(stripeSubscription.current_period_start * 1000),
      current_period_end: new Date(stripeSubscription.current_period_end * 1000),
      cancel_at_period_end: stripeSubscription.cancel_at_period_end
    });

    await User.update(
      {
        subscription_tier: tier,
        subscription_status: stripeSubscription.status
      },
      { where: { id: subscription.user_id } }
    );

    console.log(`✓ Subscription updated for user ${subscription.user_id}`);
  }

  /**
   * Handle subscription deletion
   */
  async handleSubscriptionDeleted(stripeSubscription) {
    const subscription = await Subscription.findOne({
      where: { stripe_subscription_id: stripeSubscription.id }
    });

    if (!subscription) return;

    await subscription.update({ status: 'cancelled' });

    await User.update(
      {
        subscription_tier: 'free',
        subscription_status: 'cancelled'
      },
      { where: { id: subscription.user_id } }
    );

    console.log(`✓ Subscription cancelled for user ${subscription.user_id}`);
  }

  /**
   * Handle failed payment
   */
  async handlePaymentFailed(invoice) {
    const subscription = await Subscription.findOne({
      where: { stripe_subscription_id: invoice.subscription }
    });

    if (!subscription) return;

    await User.update(
      { subscription_status: 'past_due' },
      { where: { id: subscription.user_id } }
    );

    // TODO: Send email notification
    console.log(`✗ Payment failed for user ${subscription.user_id}`);
  }

  /**
   * Get tier from Stripe price ID
   */
  getTierFromPriceId(priceId) {
    if (priceId === process.env.STRIPE_STARTER_PRICE_ID) return 'starter';
    if (priceId === process.env.STRIPE_PRO_PRICE_ID) return 'pro';
    if (priceId === process.env.STRIPE_BUSINESS_PRICE_ID) return 'business';
    return 'free';
  }

  /**
   * Verify webhook signature
   */
  verifyWebhookSignature(payload, signature) {
    try {
      return stripe.webhooks.constructEvent(
        payload,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (error) {
      console.error('Webhook signature verification failed:', error);
      throw error;
    }
  }
}

export default new StripeService();
