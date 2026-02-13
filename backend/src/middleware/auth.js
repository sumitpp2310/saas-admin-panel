const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Organization = require('../models/Organization');

const authenticate = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'Access denied. No token provided.' 
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).populate('organization');
    
    if (!user || !user.isActive) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid token or user not found.' 
      });
    }

    const organization = await Organization.findById(user.organization._id);
    if (!organization.isActive) {
      return res.status(401).json({ 
        success: false, 
        message: 'Organization is not active.' 
      });
    }

    req.user = user;
    req.organization = organization;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid token.' 
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false, 
        message: 'Token expired.' 
      });
    }
    res.status(500).json({ 
      success: false, 
      message: 'Server error during authentication.' 
    });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. Insufficient permissions.' 
      });
    }
    next();
  };
};

const checkSubscription = (...plans) => {
  return (req, res, next) => {
    if (!plans.includes(req.organization.subscription.plan)) {
      return res.status(403).json({ 
        success: false, 
        message: 'This feature requires a higher subscription plan.' 
      });
    }
    next();
  };
};

const checkUserLimit = async (req, res, next) => {
  try {
    const userCount = await User.countDocuments({ 
      organization: req.organization._id,
      isActive: true 
    });

    if (userCount >= req.organization.settings.maxUsers) {
      return res.status(403).json({ 
        success: false, 
        message: 'User limit reached for your subscription plan.' 
      });
    }

    next();
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error checking user limit.' 
    });
  }
};

module.exports = {
  authenticate,
  authorize,
  checkSubscription,
  checkUserLimit
};
