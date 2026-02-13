const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const {
  getPlans,
  createCheckoutSession,
  createPortalSession,
  getSubscription,
  cancelSubscription,
  resumeSubscription
} = require('../controllers/subscriptionController');

router.use(authenticate);

router.get('/plans', getPlans);
router.get('/', getSubscription);
router.post('/checkout', authorize('owner', 'admin'), createCheckoutSession);
router.post('/portal', authorize('owner', 'admin'), createPortalSession);
router.post('/cancel', authorize('owner', 'admin'), cancelSubscription);
router.post('/resume', authorize('owner', 'admin'), resumeSubscription);

module.exports = router;
