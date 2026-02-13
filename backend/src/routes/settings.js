const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const {
  getSettings,
  updateOrganizationSettings,
  updateOrganizationMetadata,
  updateUserPreferences,
  getSubscriptionSettings
} = require('../controllers/settingsController');

router.use(authenticate);

router.get('/', getSettings);
router.put('/organization', authorize('owner', 'admin'), updateOrganizationSettings);
router.put('/metadata', authorize('owner', 'admin'), updateOrganizationMetadata);
router.put('/user', updateUserPreferences);
router.get('/subscription', getSubscriptionSettings);

module.exports = router;
