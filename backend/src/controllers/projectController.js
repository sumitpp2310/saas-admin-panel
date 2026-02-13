const Project = require('../models/Project');
const User = require('../models/User');

const getProjects = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, priority, owner } = req.query;
    const skip = (page - 1) * limit;

    let query = { organization: req.organization._id, isActive: true };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    if (status) {
      query.status = status;
    }

    if (priority) {
      query.priority = priority;
    }

    if (owner) {
      query.owner = owner;
    }

    const projects = await Project.find(query)
      .populate('owner', 'firstName lastName email avatar')
      .populate('team.user', 'firstName lastName email avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Project.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        projects,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching projects'
    });
  }
};

const getProjectById = async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isActive: true
    })
      .populate('owner', 'firstName lastName email avatar')
      .populate('team.user', 'firstName lastName email avatar')
      .populate('attachments.uploadedBy', 'firstName lastName email avatar');

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { project }
    });
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching project'
    });
  }
};

const createProject = async (req, res) => {
  try {
    const {
      name,
      description,
      status = 'planning',
      priority = 'medium',
      budget,
      timeline,
      tags
    } = req.body;

    const project = new Project({
      name,
      description,
      organization: req.organization._id,
      owner: req.user._id,
      status,
      priority,
      budget,
      timeline,
      tags: tags || []
    });

    await project.save();

    const populatedProject = await Project.findById(project._id)
      .populate('owner', 'firstName lastName email avatar')
      .populate('team.user', 'firstName lastName email avatar');

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: { project: populatedProject }
    });
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating project'
    });
  }
};

const updateProject = async (req, res) => {
  try {
    const {
      name,
      description,
      status,
      priority,
      budget,
      timeline,
      tags,
      progress
    } = req.body;

    const project = await Project.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isActive: true
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;
    if (priority !== undefined) updateData.priority = priority;
    if (budget !== undefined) updateData.budget = budget;
    if (timeline !== undefined) updateData.timeline = timeline;
    if (tags !== undefined) updateData.tags = tags;
    if (progress !== undefined) updateData.progress = progress;

    const updatedProject = await Project.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    )
      .populate('owner', 'firstName lastName email avatar')
      .populate('team.user', 'firstName lastName email avatar');

    res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      data: { project: updatedProject }
    });
  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating project'
    });
  }
};

const deleteProject = async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isActive: true
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    project.isActive = false;
    await project.save();

    res.status(200).json({
      success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting project'
    });
  }
};

const addTeamMember = async (req, res) => {
  try {
    const { userId, role = 'viewer' } = req.body;

    const project = await Project.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isActive: true
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    const user = await User.findOne({
      _id: userId,
      organization: req.organization._id,
      isActive: true
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const existingMember = project.team.find(
      member => member.user.toString() === userId
    );

    if (existingMember) {
      return res.status(400).json({
        success: false,
        message: 'User is already a team member'
      });
    }

    project.team.push({
      user: userId,
      role,
      joinedAt: new Date()
    });

    await project.save();

    const updatedProject = await Project.findById(project._id)
      .populate('owner', 'firstName lastName email avatar')
      .populate('team.user', 'firstName lastName email avatar');

    res.status(200).json({
      success: true,
      message: 'Team member added successfully',
      data: { project: updatedProject }
    });
  } catch (error) {
    console.error('Add team member error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error adding team member'
    });
  }
};

const removeTeamMember = async (req, res) => {
  try {
    const { userId } = req.params;

    const project = await Project.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isActive: true
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    project.team = project.team.filter(
      member => member.user.toString() !== userId
    );

    await project.save();

    const updatedProject = await Project.findById(project._id)
      .populate('owner', 'firstName lastName email avatar')
      .populate('team.user', 'firstName lastName email avatar');

    res.status(200).json({
      success: true,
      message: 'Team member removed successfully',
      data: { project: updatedProject }
    });
  } catch (error) {
    console.error('Remove team member error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error removing team member'
    });
  }
};

const getProjectStats = async (req, res) => {
  try {
    const [
      totalProjects,
      activeProjects,
      completedProjects,
      onHoldProjects,
      planningProjects
    ] = await Promise.all([
      Project.countDocuments({ organization: req.organization._id, isActive: true }),
      Project.countDocuments({ organization: req.organization._id, status: 'active', isActive: true }),
      Project.countDocuments({ organization: req.organization._id, status: 'completed', isActive: true }),
      Project.countDocuments({ organization: req.organization._id, status: 'on_hold', isActive: true }),
      Project.countDocuments({ organization: req.organization._id, status: 'planning', isActive: true })
    ]);

    const projectsByPriority = await Project.aggregate([
      { $match: { organization: req.organization._id, isActive: true } },
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);

    const recentProjects = await Project.find({ organization: req.organization._id, isActive: true })
      .populate('owner', 'firstName lastName email avatar')
      .sort({ createdAt: -1 })
      .limit(5);

    const stats = {
      overview: {
        total: totalProjects,
        active: activeProjects,
        completed: completedProjects,
        onHold: onHoldProjects,
        planning: planningProjects
      },
      byPriority: projectsByPriority.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      recentProjects
    };

    res.status(200).json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    console.error('Get project stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching project stats'
    });
  }
};

module.exports = {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  addTeamMember,
  removeTeamMember,
  getProjectStats
};
