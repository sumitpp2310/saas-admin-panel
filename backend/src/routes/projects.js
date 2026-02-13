const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const { validateProject } = require('../middleware/validation');
const {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  addTeamMember,
  removeTeamMember,
  getProjectStats
} = require('../controllers/projectController');

router.use(authenticate);

router.get('/', getProjects);
router.get('/stats', getProjectStats);
router.post('/', validateProject, createProject);
router.get('/:id', getProjectById);
router.put('/:id', validateProject, updateProject);
router.delete('/:id', authorize('owner', 'admin'), deleteProject);
router.post('/:id/team', addTeamMember);
router.delete('/:id/team/:userId', removeTeamMember);

module.exports = router;
