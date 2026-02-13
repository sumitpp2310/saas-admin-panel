const Organization = require('../models/Organization');
const User = require('../models/User');

const getOrganization = async (req, res) => {
  try {
    const organization = await Organization.findById(req.organization._id)
      .populate('owner', 'firstName lastName email avatar')
      .lean();

    res.status(200).json({
      success: true,
      data: { organization }
    });
  } catch (error) {
    console.error('Get organization error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching organization'
    });
  }
};

const updateOrganization = async (req, res) => {
  try {
    const { name, logo, domain, metadata, settings } = req.body;

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (logo !== undefined) updateData.logo = logo;
    if (domain !== undefined) updateData.domain = domain;
    if (metadata !== undefined) updateData.metadata = { ...req.organization.metadata, ...metadata };
    if (settings !== undefined) updateData.settings = { ...req.organization.settings, ...settings };

    const organization = await Organization.findByIdAndUpdate(
      req.organization._id,
      updateData,
      { new: true, runValidators: true }
    ).populate('owner', 'firstName lastName email avatar');

    res.status(200).json({
      success: true,
      message: 'Organization updated successfully',
      data: { organization }
    });
  } catch (error) {
    console.error('Update organization error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating organization'
    });
  }
};

const getOrganizationStats = async (req, res) => {
  try {
    const [
      totalUsers,
      activeUsers,
      totalProjects,
      activeProjects,
      completedProjects
    ] = await Promise.all([
      User.countDocuments({ organization: req.organization._id }),
      User.countDocuments({ organization: req.organization._id, isActive: true }),
      req.organization && req.organization.Project ? 
        req.organization.Project.countDocuments({ organization: req.organization._id }) : 0,
      req.organization && req.organization.Project ? 
        req.organization.Project.countDocuments({ organization: req.organization._id, status: 'active' }) : 0,
      req.organization && req.organization.Project ? 
        req.organization.Project.countDocuments({ organization: req.organization._id, status: 'completed' }) : 0
    ]);

    const stats = {
      users: {
        total: totalUsers,
        active: activeUsers,
        inactive: totalUsers - activeUsers
      },
      projects: {
        total: totalProjects,
        active: activeProjects,
        completed: completedProjects,
        pending: totalProjects - activeProjects - completedProjects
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
    console.error('Get organization stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching organization stats'
    });
  }
};

module.exports = {
  getOrganization,
  updateOrganization,
  getOrganizationStats
};
