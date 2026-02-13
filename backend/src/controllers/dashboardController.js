const User = require('../models/User');
const Project = require('../models/Project');
const Invoice = require('../models/Invoice');
const moment = require('moment');

const getDashboardStats = async (req, res) => {
  try {
    const now = moment();
    const startOfMonth = now.clone().startOf('month');
    const endOfMonth = now.clone().endOf('month');

    const [
      totalUsers,
      activeUsers,
      newUsersThisMonth,
      totalProjects,
      activeProjects,
      completedProjects,
      totalInvoices,
      paidInvoices,
      unpaidInvoices,
      revenueThisMonth
    ] = await Promise.all([
      User.countDocuments({ organization: req.organization._id }),
      User.countDocuments({ organization: req.organization._id, isActive: true }),
      User.countDocuments({ 
        organization: req.organization._id,
        createdAt: { $gte: startOfMonth.toDate(), $lte: endOfMonth.toDate() }
      }),
      Project.countDocuments({ organization: req.organization._id, isActive: true }),
      Project.countDocuments({ organization: req.organization._id, status: 'active', isActive: true }),
      Project.countDocuments({ organization: req.organization._id, status: 'completed', isActive: true }),
      Invoice.countDocuments({ organization: req.organization._id }),
      Invoice.countDocuments({ organization: req.organization._id, status: 'paid' }),
      Invoice.countDocuments({ organization: req.organization._id, status: { $in: ['sent', 'overdue'] } }),
      Invoice.aggregate([
        {
          $match: {
            organization: req.organization._id,
            status: 'paid',
            paidDate: { $gte: startOfMonth.toDate(), $lte: endOfMonth.toDate() }
          }
        },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ])
    ]);

    const stats = {
      users: {
        total: totalUsers,
        active: activeUsers,
        newThisMonth: newUsersThisMonth,
        inactive: totalUsers - activeUsers
      },
      projects: {
        total: totalProjects,
        active: activeProjects,
        completed: completedProjects,
        pending: totalProjects - activeProjects - completedProjects
      },
      invoices: {
        total: totalInvoices,
        paid: paidInvoices,
        unpaid: unpaidInvoices,
        revenueThisMonth: revenueThisMonth[0]?.total || 0
      },
      subscription: {
        plan: req.organization.subscription.plan,
        status: req.organization.subscription.status,
        maxUsers: req.organization.settings.maxUsers,
        userUsage: activeUsers
      }
    };

    res.status(200).json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching dashboard stats'
    });
  }
};

const getRevenueChart = async (req, res) => {
  try {
    const { period = '6months' } = req.query;
    
    let startDate;
    let groupFormat;

    switch (period) {
      case '1month':
        startDate = moment().subtract(1, 'month').startOf('day');
        groupFormat = { $dateToString: { format: '%Y-%m-%d', date: '$paidDate' } };
        break;
      case '3months':
        startDate = moment().subtract(3, 'months').startOf('month');
        groupFormat = { $dateToString: { format: '%Y-%U', date: '$paidDate' } };
        break;
      case '1year':
        startDate = moment().subtract(1, 'year').startOf('month');
        groupFormat = { $dateToString: { format: '%Y-%m', date: '$paidDate' } };
        break;
      default:
        startDate = moment().subtract(6, 'months').startOf('month');
        groupFormat = { $dateToString: { format: '%Y-%m', date: '$paidDate' } };
    }

    const revenueData = await Invoice.aggregate([
      {
        $match: {
          organization: req.organization._id,
          status: 'paid',
          paidDate: { $gte: startDate.toDate() }
        }
      },
      {
        $group: {
          _id: groupFormat,
          revenue: { $sum: '$total' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
      success: true,
      data: { revenueData }
    });
  } catch (error) {
    console.error('Get revenue chart error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching revenue chart'
    });
  }
};

const getProjectProgress = async (req, res) => {
  try {
    const projects = await Project.find({ 
      organization: req.organization._id,
      isActive: true 
    })
      .select('name progress status priority owner')
      .populate('owner', 'firstName lastName email avatar')
      .sort({ progress: -1 });

    const progressData = projects.map(project => ({
      _id: project._id,
      name: project.name,
      progress: project.progress,
      status: project.status,
      priority: project.priority,
      owner: project.owner
    }));

    res.status(200).json({
      success: true,
      data: { projects: progressData }
    });
  } catch (error) {
    console.error('Get project progress error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching project progress'
    });
  }
};

const getRecentActivities = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const recentProjects = await Project.find({ 
      organization: req.organization._id,
      isActive: true 
    })
      .populate('owner', 'firstName lastName email avatar')
      .sort({ updatedAt: -1 })
      .limit(parseInt(limit));

    const recentInvoices = await Invoice.find({ 
      organization: req.organization._id 
    })
      .populate('createdBy', 'firstName lastName email avatar')
      .sort({ updatedAt: -1 })
      .limit(parseInt(limit));

    const activities = [
      ...recentProjects.map(project => ({
        _id: project._id,
        type: 'project',
        action: project.status === 'completed' ? 'completed' : 'updated',
        title: project.name,
        description: `Project ${project.status}`,
        user: project.owner,
        timestamp: project.updatedAt
      })),
      ...recentInvoices.map(invoice => ({
        _id: invoice._id,
        type: 'invoice',
        action: invoice.status,
        title: `Invoice ${invoice.invoiceNumber}`,
        description: `Invoice ${invoice.status}`,
        user: invoice.createdBy,
        timestamp: invoice.updatedAt
      }))
    ]
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, parseInt(limit));

    res.status(200).json({
      success: true,
      data: { activities }
    });
  } catch (error) {
    console.error('Get recent activities error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching recent activities'
    });
  }
};

module.exports = {
  getDashboardStats,
  getRevenueChart,
  getProjectProgress,
  getRecentActivities
};
