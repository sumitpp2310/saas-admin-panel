const express = require('express');
const router = express.Router();
const { authenticate, authorize, checkUserLimit } = require('../middleware/auth');
const { validateUserUpdate } = require('../middleware/validation');
const {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  inviteUser
} = require('../controllers/userController');

router.use(authenticate);

router.get('/', authorize('owner', 'admin'), getUsers);
router.post('/', authorize('owner', 'admin'), checkUserLimit, inviteUser);
router.get('/:id', authorize('owner', 'admin'), getUserById);
router.put('/:id', authorize('owner', 'admin'), validateUserUpdate, updateUser);
router.delete('/:id', authorize('owner'), deleteUser);

module.exports = router;
