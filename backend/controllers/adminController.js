const User = require('../models/User');
const Visitor = require('../models/Visitor');
const Appointment = require('../models/Appointment');
const Pass = require('../models/Pass');
const CheckLog = require('../models/CheckLog');
const AuditLog = require('../models/AuditLog');
const { createAudit } = require('../middleware/authMiddleware');

// @desc    Get system-wide analytics & KPIs
// @route   GET /api/admin/analytics
// @access  Private (Admin)
const getAnalytics = async (req, res, next) => {
  try {
    const today = new Date();
    const startOfToday = new Date(today.setHours(0, 0, 0, 0));
    const endOfToday = new Date(today.setHours(23, 59, 59, 999));

    // Core Metrics
    const totalUsers = await User.countDocuments();
    const totalVisitorsAllTime = await Visitor.countDocuments();
    const totalPassesActive = await Pass.countDocuments({ status: 'active' });
    const currentlyOnPremises = await CheckLog.countDocuments({ status: 'checked_in' });
    const todayCheckIns = await CheckLog.countDocuments({
      checkInTime: { $gte: startOfToday, $lte: endOfToday },
    });
    const pendingAppointments = await Appointment.countDocuments({ status: 'pending' });

    // Check Overstay Count
    const activeLogs = await CheckLog.find({ status: 'checked_in' })
      .populate('appointment')
      .populate('pass');
    const now = new Date();
    let overstayCount = 0;
    activeLogs.forEach((log) => {
      if (log.appointment && log.appointment.expectedCheckOut && now > new Date(log.appointment.expectedCheckOut)) {
        overstayCount++;
      } else if (log.pass && log.pass.validUntil && now > new Date(log.pass.validUntil)) {
        overstayCount++;
      }
    });

    // Last 7 days trend
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const logsLast7Days = await CheckLog.find({
      checkInTime: { $gte: sevenDaysAgo },
    });

    const dailyTrendMap = {};
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const key = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
      dailyTrendMap[key] = 0;
    }

    logsLast7Days.forEach((log) => {
      const key = new Date(log.checkInTime).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
      if (dailyTrendMap[key] !== undefined) {
        dailyTrendMap[key]++;
      }
    });

    const visitorTrend = Object.keys(dailyTrendMap).map((date) => ({
      date,
      visitors: dailyTrendMap[date],
    }));

    // Department Distribution
    const departmentAgg = await Appointment.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]);
    const departmentDistribution = departmentAgg.map((item) => ({
      name: item._id || 'General',
      value: item.count,
    }));

    // Purpose Distribution
    const purposeAgg = await Appointment.aggregate([
      { $group: { _id: '$purpose', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]);
    const purposeDistribution = purposeAgg.map((item) => ({
      name: item._id || 'Other',
      value: item.count,
    }));

    // Gate activity
    const gateAgg = await CheckLog.aggregate([
      { $group: { _id: '$gate', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    const gateActivity = gateAgg.map((item) => ({
      name: item._id || 'Main Gate',
      count: item.count,
    }));

    res.json({
      success: true,
      data: {
        kpi: {
          todayCheckIns,
          currentlyOnPremises,
          overstayCount,
          activePasses: totalPassesActive,
          pendingApprovals: pendingAppointments,
          totalVisitors: totalVisitorsAllTime,
          totalUsers,
        },
        visitorTrend,
        departmentDistribution,
        purposeDistribution,
        gateActivity,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get audit logs
// @route   GET /api/admin/audit-logs
// @access  Private (Admin)
const getAuditLogs = async (req, res, next) => {
  try {
    const { category, search, page = 1, limit = 25 } = req.query;
    let query = {};

    if (category && category !== 'all') {
      query.category = category;
    }

    if (search) {
      query.action = { $regex: search, $options: 'i' };
    }

    const count = await AuditLog.countDocuments(query);
    const logs = await AuditLog.find(query)
      .populate('user', 'name email role department')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      count,
      page: Number(page),
      pages: Math.ceil(count / limit),
      data: logs,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all users for user management
// @route   GET /api/admin/users
// @access  Private (Admin)
const getUsers = async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    let query = {};

    if (role && role !== 'all') {
      query.role = role;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } },
      ];
    }

    const count = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      count,
      page: Number(page),
      pages: Math.ceil(count / limit),
      data: users,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Admin creates a user (Staff / Host / Security / Admin)
// @route   POST /api/admin/users
// @access  Private (Admin)
const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, department, organization, location, phone } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email is already registered' });
    }

    const user = await User.create({
      name,
      email,
      password: password || 'Welcome@123',
      role: role || 'host',
      department: department || 'General',
      organization: organization || 'Nexus Global Tech HQ',
      location: location || 'Main Campus - Tower A',
      phone: phone || '',
    });

    await createAudit({
      user: req.user,
      action: 'USER_CREATED_BY_ADMIN',
      category: 'USER_MGMT',
      targetType: 'User',
      targetId: user._id,
      details: { email: user.email, role: user.role, name: user.name },
      req,
    });

    res.status(201).json({
      success: true,
      message: `User ${user.name} created successfully`,
      data: user,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update user status / role / active
// @route   PUT /api/admin/users/:id
// @access  Private (Admin)
const updateUser = async (req, res, next) => {
  try {
    const { role, isActive, department, location, phone } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (role) user.role = role;
    if (isActive !== undefined) user.isActive = isActive;
    if (department) user.department = department;
    if (location) user.location = location;
    if (phone) user.phone = phone;

    await user.save();

    await createAudit({
      user: req.user,
      action: 'USER_UPDATED_BY_ADMIN',
      category: 'USER_MGMT',
      targetType: 'User',
      targetId: user._id,
      details: { role, isActive, department },
      req,
    });

    res.json({
      success: true,
      message: 'User updated successfully',
      data: user,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAnalytics,
  getAuditLogs,
  getUsers,
  createUser,
  updateUser,
};
