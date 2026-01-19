const express = require('express');
const { register, login, getProfile, updateProfile, listAllUsers, deleteUser } = require('../controllers/authController');
const { auth, requireAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', auth, getProfile);
router.put('/me', auth, upload.single('avatar'), updateProfile);

// Admin routes
router.get('/users', auth, requireAdmin, listAllUsers);
router.delete('/users/:id', auth, requireAdmin, deleteUser);

module.exports = router;


