const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const {
  getOrganization,
  updateOrganization,
  getOrganizationStats
} = require('../controllers/organizationController');

router.use(authenticate);

router.get('/', getOrganization);
router.put('/', authorize('owner', 'admin'), updateOrganization);
router.get('/stats', authorize('owner', 'admin'), getOrganizationStats);

module.exports = router;
