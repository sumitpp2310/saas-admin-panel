const stripe = require('../config/stripe');
const Organization = require('../models/Organization');
const User = require('../models/User');

const plans = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    features: ['Up to 5 users', 'Basic analytics', 'Email support'],
    maxUsers: 5,
    stripePriceId: null
  },
  {
    id: 'starter',
    name: 'Starter',
    price: 29,
    features: ['Up to 20 users', 'Advanced analytics', 'Priority support', 'API access'],
    maxUsers: 20,
    stripePriceId: 'price_starter_monthly'
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 99,
    features: ['Up to 100 users', 'Full analytics', '24/7 support', 'Advanced API', 'Custom integrations'],
    maxUsers: 100,
    stripePriceId: 'price_pro_monthly'
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 299,
    features: ['Unlimited users', 'White-label options', 'Dedicated support', 'Custom features'],
    maxUsers: -1,
    stripePriceId: 'price_enterprise_monthly'
  }
];

const getPlans = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      data: { plans }
    });
  } catch (error) {
    console.error('Get plans error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching plans'
    });
  }
};

const createCheckoutSession = async (req, res) => {
  try {
    const { planId } = req.body;

    const plan = plans.find(p => p.id === planId);
    if (!plan) {
      return res.status(400).json({
        success: false,
        message: 'Invalid plan selected'
      });
    }

    if (plan.price === 0) {
      req.organization.subscription.plan = planId;
      req.organization.subscription.status = 'active';
      req.organization.settings.maxUsers = plan.maxUsers;
      await req.organization.save();

      return res.status(200).json({
        success: true,
        message: 'Subscribed to free plan successfully',
        data: { organization: req.organization }
      });
    }

    let customerId = req.organization.subscription.stripeCustomerId;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: req.user.email,
        name: `${req.user.firstName} ${req.user.lastName}`,
        metadata: {
          organizationId: req.organization._id.toString()
        }
      });
      customerId = customer.id;
      req.organization.subscription.stripeCustomerId = customerId;
      await req.organization.save();
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: plan.stripePriceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${process.env.FRONTEND_URL}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/billing/cancel`,
      metadata: {
        organizationId: req.organization._id.toString(),
        planId: planId
      }
    });

    res.status(200).json({
      success: true,
      data: { sessionId: session.id }
    });
  } catch (error) {
    console.error('Create checkout session error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating checkout session'
    });
  }
};

const createPortalSession = async (req, res) => {
  try {
    const customerId = req.organization.subscription.stripeCustomerId;

    if (!customerId) {
      return res.status(400).json({
        success: false,
        message: 'No active subscription found'
      });
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${process.env.FRONTEND_URL}/billing`,
    });

    res.status(200).json({
      success: true,
      data: { url: session.url }
    });
  } catch (error) {
    console.error('Create portal session error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating portal session'
    });
  }
};

const getSubscription = async (req, res) => {
  try {
    let subscriptionDetails = null;

    if (req.organization.subscription.stripeSubscriptionId) {
      try {
        const subscription = await stripe.subscriptions.retrieve(
          req.organization.subscription.stripeSubscriptionId
        );
        
        subscriptionDetails = {
          id: subscription.id,
          status: subscription.status,
          currentPeriodStart: new Date(subscription.current_period_start * 1000),
          currentPeriodEnd: new Date(subscription.current_period_end * 1000),
          cancelAtPeriodEnd: subscription.cancel_at_period_end,
          canceledAt: subscription.canceled_at ? new Date(subscription.canceled_at * 1000) : null
        };
      } catch (stripeError) {
        console.error('Error fetching Stripe subscription:', stripeError);
      }
    }

    const currentPlan = plans.find(p => p.id === req.organization.subscription.plan);

    res.status(200).json({
      success: true,
      data: {
        subscription: {
          ...req.organization.subscription,
          details: subscriptionDetails,
          plan: currentPlan
        }
      }
    });
  } catch (error) {
    console.error('Get subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching subscription'
    });
  }
};

const cancelSubscription = async (req, res) => {
  try {
    if (!req.organization.subscription.stripeSubscriptionId) {
      return res.status(400).json({
        success: false,
        message: 'No active subscription to cancel'
      });
    }

    const subscription = await stripe.subscriptions.retrieve(
      req.organization.subscription.stripeSubscriptionId
    );

    if (subscription.cancel_at_period_end) {
      return res.status(400).json({
        success: false,
        message: 'Subscription is already scheduled for cancellation'
      });
    }

    const updatedSubscription = await stripe.subscriptions.update(
      req.organization.subscription.stripeSubscriptionId,
      { cancel_at_period_end: true }
    );

    req.organization.subscription.cancelAtPeriodEnd = true;
    await req.organization.save();

    res.status(200).json({
      success: true,
      message: 'Subscription will be cancelled at the end of the billing period',
      data: {
        cancelAtPeriodEnd: true,
        currentPeriodEnd: new Date(updatedSubscription.current_period_end * 1000)
      }
    });
  } catch (error) {
    console.error('Cancel subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error cancelling subscription'
    });
  }
};

const resumeSubscription = async (req, res) => {
  try {
    if (!req.organization.subscription.stripeSubscriptionId) {
      return res.status(400).json({
        success: false,
        message: 'No subscription found to resume'
      });
    }

    const subscription = await stripe.subscriptions.retrieve(
      req.organization.subscription.stripeSubscriptionId
    );

    if (!subscription.cancel_at_period_end) {
      return res.status(400).json({
        success: false,
        message: 'Subscription is not scheduled for cancellation'
      });
    }

    await stripe.subscriptions.update(
      req.organization.subscription.stripeSubscriptionId,
      { cancel_at_period_end: false }
    );

    req.organization.subscription.cancelAtPeriodEnd = false;
    await req.organization.save();

    res.status(200).json({
      success: true,
      message: 'Subscription resumed successfully'
    });
  } catch (error) {
    console.error('Resume subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error resuming subscription'
    });
  }
};

module.exports = {
  getPlans,
  createCheckoutSession,
  createPortalSession,
  getSubscription,
  cancelSubscription,
  resumeSubscription
};
