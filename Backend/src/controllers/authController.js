const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

function signToken(user) {
  const payload = { id: user._id, role: user.role };
  const secret = process.env.JWT_SECRET;
  const expiresIn = '7d';

  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }

  return jwt.sign(payload, secret, { expiresIn });
}

async function register(req, res) {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email, password required' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const hash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hash,
    });

    const token = signToken(user);

    const userResponse = user.toObject();
    delete userResponse.password;
    userResponse.id = userResponse._id; // Ensure 'id' is available for frontend

    return res.status(201).json({
      user: userResponse,
      token,
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'email, password required' });
    }

    // Normalize email to lowercase for case-insensitive search
    const normalizedEmail = email.toLowerCase().trim();
    
    console.log('Login attempt for email:', normalizedEmail);
    
    const user = await User.findOne({ email: normalizedEmail });
    
    if (!user) {
      console.log('User not found:', normalizedEmail);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    console.log('User found:', user.email, 'Role:', user.role);
    
    const isMatch = await bcrypt.compare(password, user.password);
    
    if (!isMatch) {
      console.log('Password mismatch for user:', normalizedEmail);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    console.log('Login successful for user:', normalizedEmail);
    const token = signToken(user);

    const userResponse = user.toObject();
    delete userResponse.password;
    userResponse.id = userResponse._id; // Ensure 'id' is available for frontend

    return res.json({
      user: userResponse,
      token,
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

async function getProfile(req, res) {
  return res.json({ user: req.user });
}

async function updateProfile(req, res) {
  try {
    const { name, phone, address, identityCard } = req.body;
    console.log('Update profile request for user:', req.user._id, { name, phone, address, identityCard });
    const updates = {};

    if (name) {
      updates.name = name;
    }

    if (phone) {
      updates.phone = phone;
    }

    if (address) {
      updates.address = address;
    }

    if (identityCard) {
      updates.identityCard = identityCard;
    }

    if (req.file) {
      const filename = req.file.filename;
      updates.avatarUrl = `/uploads/${filename}`;
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
      select: '-password',
    });

    const userResponse = user.toObject();
    userResponse.id = userResponse._id;

    console.log('Profile updated successfully:', userResponse.id);
    return res.json({ user: userResponse });
  } catch (err) {
    console.error('Update profile error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

async function listAllUsers(req, res) {
  try {
    console.log('Admin requesting user list...');
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    console.log(`Found ${users.length} users. Mapping IDs...`);
    const usersWithId = users.map(u => {
      const obj = u.toObject();
      obj.id = obj._id;
      return obj;
    });
    return res.json(usersWithId);
  } catch (err) {
    console.error('List users error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

async function deleteUser(req, res) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Prevent self-deletion if needed, or allow it. Usually admins shouldn't delete themselves easily.
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot delete yourself' });
    }

    await user.deleteOne();
    return res.json({ message: 'User deleted successfully' });
  } catch (err) {
    console.error('Delete user error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  listAllUsers,
  deleteUser,
};


