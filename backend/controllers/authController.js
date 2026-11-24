const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { createAudit } = require('../middleware/authMiddleware');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'passhub_super_secret_jwt_key_2026', {
    expiresIn: '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res, next) => {
  try {
    const { name, email, password, role, phone, department, organization, location } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists' });
    }

    // Default first user to admin or respect requested role
    const count = await User.countDocuments();
    const assignedRole = count === 0 ? 'admin' : (role || 'visitor');

    const user = await User.create({
      name,
      email,
      password,
      role: assignedRole,
      phone,
      department: department || 'General',
      organization: organization || 'Nexus Global Tech HQ',
      location: location || 'Main Campus - Tower A',
    });

    await createAudit({
      user,
      action: 'USER_REGISTERED',
      category: 'AUTH',
      targetType: 'User',
      targetId: user._id,
      details: { email: user.email, role: user.role },
      req,
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        organization: user.organization,
        location: user.location,
        phone: user.phone,
        avatar: user.avatar,
        token,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Your account has been deactivated. Contact Admin.' });
    }

    await createAudit({
      user,
      action: 'USER_LOGGED_IN',
      category: 'AUTH',
      targetType: 'User',
      targetId: user._id,
      details: { email: user.email, role: user.role },
      req,
    });

    const token = generateToken(user._id);

    res.json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        organization: user.organization,
        location: user.location,
        phone: user.phone,
        avatar: user.avatar,
        token,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({
      success: true,
      data: user,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, department, location, avatar } = req.body;
    const user = await User.findById(req.user._id);

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (department) user.department = department;
    if (location) user.location = location;
    if (avatar) user.avatar = avatar;

    await user.save();

    res.json({
      success: true,
      data: user,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all staff/hosts (for selection when booking visits)
// @route   GET /api/auth/hosts
// @access  Public (or Private)
const getHosts = async (req, res, next) => {
  try {
    const hosts = await User.find({ role: { $in: ['host', 'admin'] }, isActive: true })
      .select('name email department phone organization location avatar')
      .sort('name');

    res.json({
      success: true,
      count: hosts.length,
      data: hosts,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  getHosts,
};
