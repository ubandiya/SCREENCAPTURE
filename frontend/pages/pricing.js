import Layout from '../components/Layout';
import Link from 'next/link';
import { CheckIcon } from '@heroicons/react/24/solid';

export default function Pricing() {
  const plans = [
    {
      name: 'Free',
      price: '£0',
      period: 'forever',
      description: 'Perfect for trying out the API',
      features: [
        '100 screenshots/month',
        '10 requests/hour',
        'All formats (PNG, JPG, PDF)',
        'Device emulation',
        'Email support'
      ],
      cta: 'Get Started',
      ctaLink: '/register',
      popular: false
    },
    {
      name: 'Starter',
      price: '£29',
      period: 'month',
      priceId: process.env.NEXT_PUBLIC_STRIPE_STARTER_PRICE_ID,
      description: 'Great for small projects',
      features: [
        '1,000 screenshots/month',
        '100 requests/hour',
        'All formats (PNG, JPG, PDF)',
        'Device emulation',
        'Full-page capture',
        'Priority email support',
        'API analytics'
      ],
      cta: 'Start Trial',
      ctaLink: '/register',
      popular: false
    },
    {
      name: 'Pro',
      price: '£79',
      period: 'month',
      priceId: process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID,
      description: 'Best for growing businesses',
      features: [
        '5,000 screenshots/month',
        '500 requests/hour',
        'All formats (PNG, JPG, PDF, WebP)',
        'Device emulation',
        'Full-page capture',
        'Custom dimensions',
        'Priority support',
        'Advanced analytics',
        'Webhook notifications'
      ],
      cta: 'Start Trial',
      ctaLink: '/register',
      popular: true
    },
    {
      name: 'Business',
      price: '£199',
      period: 'month',
      priceId: process.env.NEXT_PUBLIC_STRIPE_BUSINESS_PRICE_ID,
      description: 'For large-scale applications',
      features: [
        '20,000 screenshots/month',
        '1,000 requests/hour',
        'All formats',
        'Everything in Pro',
        'Dedicated support',
        'SLA guarantee',
        '99.99% uptime',
        'Custom integrations'
      ],
      cta: 'Start Trial',
      ctaLink: '/register',
      popular: false
    }
  ];

  return (
    <Layout title="Pricing - ScreenCapture API">
      <section className="py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Simple, Transparent Pricing
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Choose the plan that fits your needs. All plans include full API access.
            </p>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {plans.map((plan, index) => (
              <div
                key={index}
                className={`card relative ${
                  plan.popular ? 'ring-2 ring-primary-600 shadow-xl' : ''
                }`}
              >
                {plan.popular && (
                  <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                    <span className="bg-primary-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                  <p className="text-gray-600 text-sm">{plan.description}</p>
                </div>

                <div className="mb-6">
                  <span className="text-5xl font-bold text-gray-900">{plan.price}</span>
                  <span className="text-gray-600">/{plan.period}</span>
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start">
                      <CheckIcon className="h-5 w-5 text-primary-600 mr-2 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-600 text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={plan.ctaLink}
                  className={`block text-center w-full py-3 rounded-lg font-semibold transition-colors ${
                    plan.popular
                      ? 'bg-primary-600 text-white hover:bg-primary-700'
                      : 'bg-gray-200 text-gray-900 hover:bg-gray-300'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>

          {/* FAQ */}
          <div className="mt-20 max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
              Frequently Asked Questions
            </h2>
            <div className="space-y-6">
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-2">Can I change plans later?</h3>
                <p className="text-gray-600">
                  Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.
                </p>
              </div>
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-2">What happens if I exceed my limit?</h3>
                <p className="text-gray-600">
                  Your API will return a rate limit error. You can upgrade your plan for higher limits.
                </p>
              </div>
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-2">Do you offer refunds?</h3>
                <p className="text-gray-600">
                  Yes, we offer a 14-day money-back guarantee on all paid plans.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
