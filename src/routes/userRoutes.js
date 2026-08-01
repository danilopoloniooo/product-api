const express = require('express');
const {
  getMyProfile,
  getAllUsers,
  updateUser,
  deleteUser,
} = require('../controllers/userController');
const authenticate = require('../middlewares/auth');
const authorize = require('../middlewares/role');
const validate = require('../middlewares/validate');
const { updateUserSchema } = require('../validators/userValidator');

const router = express.Router();

router.use(authenticate);

router.get('/me', getMyProfile); // qualquer usuário autenticado

router.get('/', authorize('ADMIN'), getAllUsers);
router.put('/:id', authorize('ADMIN'), validate(updateUserSchema), updateUser);
router.delete('/:id', authorize('ADMIN'), deleteUser);

module.exports = router;
