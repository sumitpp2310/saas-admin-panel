const Organization = require('../models/Organization');
const User = require('../models/User');

const getSettings = async (req, res) => {
  try {
    const organization = await Organization.findById(req.organization._id)
      .select('settings metadata subscription')
      .lean();

    const userPreferences = req.user.preferences;

    res.status(200).json({
      success: true,
      data: {
        organization: {
          settings: organization.settings,
          metadata: organization.metadata,
          subscription: organization.subscription
        },
        user: {
          preferences: userPreferences
        }
      }
    });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching settings'
    });
  }
};

const updateOrganizationSettings = async (req, res) => {
  try {
    const { allowInvites, requireApproval, maxUsers } = req.body;

    const updateData = {};
    if (allowInvites !== undefined) updateData['settings.allowInvites'] = allowInvites;
    if (requireApproval !== undefined) updateData['settings.requireApproval'] = requireApproval;
    if (maxUsers !== undefined) updateData['settings.maxUsers'] = maxUsers;

    const organization = await Organization.findByIdAndUpdate(
      req.organization._id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('settings');

    res.status(200).json({
      success: true,
      message: 'Organization settings updated successfully',
      data: { settings: organization.settings }
    });
  } catch (error) {
    console.error('Update organization settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating organization settings'
    });
  }
};

const updateOrganizationMetadata = async (req, res) => {
  try {
    const { industry, size, website, phone, address } = req.body;

    const updateData = {};
    if (industry !== undefined) updateData['metadata.industry'] = industry;
    if (size !== undefined) updateData['metadata.size'] = size;
    if (website !== undefined) updateData['metadata.website'] = website;
    if (phone !== undefined) updateData['metadata.phone'] = phone;
    if (address !== undefined) updateData['metadata.address'] = address;

    const organization = await Organization.findByIdAndUpdate(
      req.organization._id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('metadata');

    res.status(200).json({
      success: true,
      message: 'Organization metadata updated successfully',
      data: { metadata: organization.metadata }
    });
  } catch (error) {
    console.error('Update organization metadata error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating organization metadata'
    });
  }
};

const updateUserPreferences = async (req, res) => {
  try {
    const { theme, notifications } = req.body;

    const updateData = {};
    if (theme !== undefined) updateData['preferences.theme'] = theme;
    if (notifications !== undefined) {
      updateData['preferences.notifications'] = {
        ...req.user.preferences.notifications,
        ...notifications
      };
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('preferences');

    res.status(200).json({
      success: true,
      message: 'User preferences updated successfully',
      data: { preferences: user.preferences }
    });
  } catch (error) {
    console.error('Update user preferences error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating user preferences'
    });
  }
};

const getSubscriptionSettings = async (req, res) => {
  try {
    const organization = await Organization.findById(req.organization._id)
      .select('subscription settings')
      .lean();

    const userCount = await User.countDocuments({
      organization: req.organization._id,
      isActive: true
    });

    const subscriptionData = {
      currentPlan: organization.subscription.plan,
      status: organization.subscription.status,
      maxUsers: organization.settings.maxUsers,
      currentUsers: userCount,
      userLimit: organization.settings.maxUsers,
      canAddUsers: userCount < organization.settings.maxUsers
    };

    res.status(200).json({
      success: true,
      data: { subscription: subscriptionData }
    });
  } catch (error) {
    console.error('Get subscription settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching subscription settings'
    });
  }
};

module.exports = {
  getSettings,
  updateOrganizationSettings,
  updateOrganizationMetadata,
  updateUserPreferences,
  getSubscriptionSettings
};
