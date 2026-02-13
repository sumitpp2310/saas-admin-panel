const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const { validateInvoice } = require('../middleware/validation');
const {
  getInvoices,
  getInvoiceById,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  sendInvoice,
  createPaymentIntent,
  getInvoiceStats
} = require('../controllers/invoiceController');

router.use(authenticate);

router.get('/', getInvoices);
router.get('/stats', authorize('owner', 'admin'), getInvoiceStats);
router.post('/', validateInvoice, createInvoice);
router.get('/:id', getInvoiceById);
router.put('/:id', validateInvoice, updateInvoice);
router.delete('/:id', authorize('owner', 'admin'), deleteInvoice);
router.post('/:id/send', authorize('owner', 'admin'), sendInvoice);
router.post('/:id/payment-intent', createPaymentIntent);

module.exports = router;
