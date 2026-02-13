const stripe = require('../config/stripe');
const Invoice = require('../models/Invoice');

const getInvoices = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, customer } = req.query;
    const skip = (page - 1) * limit;

    let query = { organization: req.organization._id };

    if (search) {
      query.$or = [
        { invoiceNumber: { $regex: search, $options: 'i' } },
        { 'customer.name': { $regex: search, $options: 'i' } },
        { 'customer.email': { $regex: search, $options: 'i' } }
      ];
    }

    if (status) {
      query.status = status;
    }

    if (customer) {
      query['customer.name'] = { $regex: customer, $options: 'i' };
    }

    const invoices = await Invoice.find(query)
      .populate('createdBy', 'firstName lastName email avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Invoice.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        invoices,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get invoices error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching invoices'
    });
  }
};

const getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      organization: req.organization._id
    }).populate('createdBy', 'firstName lastName email avatar');

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { invoice }
    });
  } catch (error) {
    console.error('Get invoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching invoice'
    });
  }
};

const createInvoice = async (req, res) => {
  try {
    const {
      customer,
      items,
      tax = { rate: 0 },
      currency = 'USD',
      dueDate,
      notes
    } = req.body;

    const invoice = new Invoice({
      customer,
      items,
      tax,
      currency,
      dueDate,
      notes,
      organization: req.organization._id,
      createdBy: req.user._id,
      status: 'draft'
    });

    await invoice.save();

    const populatedInvoice = await Invoice.findById(invoice._id)
      .populate('createdBy', 'firstName lastName email avatar');

    res.status(201).json({
      success: true,
      message: 'Invoice created successfully',
      data: { invoice: populatedInvoice }
    });
  } catch (error) {
    console.error('Create invoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating invoice'
    });
  }
};

const updateInvoice = async (req, res) => {
  try {
    const {
      customer,
      items,
      tax,
      currency,
      dueDate,
      notes,
      status
    } = req.body;

    const invoice = await Invoice.findOne({
      _id: req.params.id,
      organization: req.organization._id
    });

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    if (invoice.status === 'paid' && status !== 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Cannot modify a paid invoice'
      });
    }

    const updateData = {};
    if (customer !== undefined) updateData.customer = customer;
    if (items !== undefined) updateData.items = items;
    if (tax !== undefined) updateData.tax = tax;
    if (currency !== undefined) updateData.currency = currency;
    if (dueDate !== undefined) updateData.dueDate = dueDate;
    if (notes !== undefined) updateData.notes = notes;
    if (status !== undefined) updateData.status = status;

    const updatedInvoice = await Invoice.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('createdBy', 'firstName lastName email avatar');

    res.status(200).json({
      success: true,
      message: 'Invoice updated successfully',
      data: { invoice: updatedInvoice }
    });
  } catch (error) {
    console.error('Update invoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating invoice'
    });
  }
};

const deleteInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      organization: req.organization._id
    });

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    if (invoice.status === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete a paid invoice'
      });
    }

    await Invoice.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Invoice deleted successfully'
    });
  } catch (error) {
    console.error('Delete invoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting invoice'
    });
  }
};

const sendInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      organization: req.organization._id
    });

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    if (invoice.status !== 'draft') {
      return res.status(400).json({
        success: false,
        message: 'Only draft invoices can be sent'
      });
    }

    invoice.status = 'sent';
    await invoice.save();

    res.status(200).json({
      success: true,
      message: 'Invoice sent successfully',
      data: { invoice }
    });
  } catch (error) {
    console.error('Send invoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error sending invoice'
    });
  }
};

const createPaymentIntent = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      organization: req.organization._id
    });

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    if (invoice.status === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Invoice is already paid'
      });
    }

    if (invoice.stripePaymentIntentId) {
      try {
        const existingPaymentIntent = await stripe.paymentIntents.retrieve(
          invoice.stripePaymentIntentId
        );
        
        if (existingPaymentIntent.status === 'succeeded') {
          invoice.status = 'paid';
          invoice.paidDate = new Date();
          await invoice.save();
          
          return res.status(400).json({
            success: false,
            message: 'Invoice is already paid'
          });
        }
      } catch (error) {
        console.error('Error checking existing payment intent:', error);
      }
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(invoice.total * 100),
      currency: invoice.currency.toLowerCase(),
      metadata: {
        invoiceId: invoice._id.toString(),
        organizationId: req.organization._id.toString()
      },
      receipt_email: invoice.customer.email
    });

    invoice.stripePaymentIntentId = paymentIntent.id;
    await invoice.save();

    res.status(200).json({
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id
      }
    });
  } catch (error) {
    console.error('Create payment intent error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating payment intent'
    });
  }
};

const getInvoiceStats = async (req, res) => {
  try {
    const [
      totalInvoices,
      paidInvoices,
      sentInvoices,
      draftInvoices,
      overdueInvoices,
      totalRevenue,
      outstandingRevenue
    ] = await Promise.all([
      Invoice.countDocuments({ organization: req.organization._id }),
      Invoice.countDocuments({ organization: req.organization._id, status: 'paid' }),
      Invoice.countDocuments({ organization: req.organization._id, status: 'sent' }),
      Invoice.countDocuments({ organization: req.organization._id, status: 'draft' }),
      Invoice.countDocuments({ 
        organization: req.organization._id, 
        status: { $in: ['sent', 'overdue'] },
        dueDate: { $lt: new Date() }
      }),
      Invoice.aggregate([
        { $match: { organization: req.organization._id, status: 'paid' } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),
      Invoice.aggregate([
        { $match: { organization: req.organization._id, status: { $in: ['sent', 'overdue'] } } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ])
    ]);

    const stats = {
      overview: {
        total: totalInvoices,
        paid: paidInvoices,
        sent: sentInvoices,
        draft: draftInvoices,
        overdue: overdueInvoices
      },
      revenue: {
        total: totalRevenue[0]?.total || 0,
        outstanding: outstandingRevenue[0]?.total || 0
      }
    };

    res.status(200).json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    console.error('Get invoice stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching invoice stats'
    });
  }
};

module.exports = {
  getInvoices,
  getInvoiceById,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  sendInvoice,
  createPaymentIntent,
  getInvoiceStats
};
