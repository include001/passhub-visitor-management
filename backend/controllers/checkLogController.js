const CheckLog = require('../models/CheckLog');
const Pass = require('../models/Pass');
const Appointment = require('../models/Appointment');
const Visitor = require('../models/Visitor');
const User = require('../models/User');
const { createNotification } = require('../services/notificationService');
const { createAudit } = require('../middleware/authMiddleware');

// @desc    Check-in visitor via pass number or QR token
// @route   POST /api/checklogs/checkin
// @access  Private (Security, Admin)
const checkIn = async (req, res, next) => {
  try {
    const { passNumber, passId, gate, notes } = req.body;

    let query = {};
    if (passId) query._id = passId;
    else if (passNumber) query.passNumber = passNumber.trim();
    else {
      return res.status(400).json({ success: false, message: 'Pass number or ID is required' });
    }

    const pass = await Pass.findOne(query)
      .populate('visitor')
      .populate('host')
      .populate('appointment');

    if (!pass) {
      return res.status(404).json({ success: false, message: 'Pass not found' });
    }

    if (pass.status === 'revoked') {
      return res.status(400).json({ success: false, message: 'This pass has been REVOKED. Access Denied.' });
    }

    // Check if already checked in without check-out
    const existingActiveLog = await CheckLog.findOne({
      pass: pass._id,
      status: 'checked_in',
    });

    if (existingActiveLog) {
      return res.status(400).json({
        success: false,
        message: `Visitor is already checked in since ${new Date(existingActiveLog.checkInTime).toLocaleTimeString()}. Please check out first.`,
        activeLog: existingActiveLog,
      });
    }

    const checkInTime = new Date();
    const effectiveGate = gate || 'Main Entrance - Gate 1';

    const checkLog = await CheckLog.create({
      pass: pass._id,
      visitor: pass.visitor._id,
      host: pass.host._id,
      appointment: pass.appointment ? pass.appointment._id : null,
      checkInTime,
      checkedInBy: req.user._id,
      gate: effectiveGate,
      status: 'checked_in',
      notes: notes || '',
    });

    // Notify Host employee that visitor has arrived
    await createNotification({
      recipientId: pass.host._id,
      title: 'Visitor Arrived at Gate',
      message: `${pass.visitor.name} (${pass.visitor.company}) has checked in at ${effectiveGate} and is heading towards your location.`,
      type: 'visitor_arrived',
      email: pass.host.email,
      phone: pass.host.phone,
      link: '/security/on-premises',
      metadata: { checkLogId: checkLog._id, passNumber: pass.passNumber },
    });

    await createAudit({
      user: req.user,
      action: 'VISITOR_CHECKED_IN',
      category: 'CHECK_IN_OUT',
      targetType: 'CheckLog',
      targetId: checkLog._id,
      details: {
        passNumber: pass.passNumber,
        visitor: pass.visitor.name,
        host: pass.host.name,
        gate: effectiveGate,
      },
      req,
    });

    const populatedLog = await CheckLog.findById(checkLog._id)
      .populate('visitor')
      .populate('host', 'name email department phone organization location avatar')
      .populate('checkedInBy', 'name email role')
      .populate('pass');

    res.status(201).json({
      success: true,
      message: `${pass.visitor.name} successfully checked in!`,
      data: populatedLog,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Check-out visitor
// @route   POST /api/checklogs/checkout
// @access  Private (Security, Admin)
const checkOut = async (req, res, next) => {
  try {
    const { logId, passNumber, passId, notes } = req.body;

    let log = null;
    if (logId) {
      log = await CheckLog.findById(logId)
        .populate('visitor')
        .populate('host')
        .populate('pass')
        .populate('appointment');
    } else if (passNumber || passId) {
      let passQuery = passId ? { _id: passId } : { passNumber: passNumber.trim() };
      const pass = await Pass.findOne(passQuery);
      if (pass) {
        log = await CheckLog.findOne({ pass: pass._id, status: 'checked_in' })
          .populate('visitor')
          .populate('host')
          .populate('pass')
          .populate('appointment');
      }
    }

    if (!log) {
      return res.status(404).json({ success: false, message: 'No active check-in record found to check out' });
    }

    const checkOutTime = new Date();
    const durationMinutes = Math.max(1, Math.round((checkOutTime.getTime() - new Date(log.checkInTime).getTime()) / (1000 * 60)));

    log.checkOutTime = checkOutTime;
    log.checkedOutBy = req.user._id;
    log.status = 'checked_out';
    log.durationMinutes = durationMinutes;
    if (notes) {
      log.notes = log.notes ? `${log.notes}; Exit: ${notes}` : `Exit: ${notes}`;
    }

    await log.save();

    // Notify Host employee
    if (log.host) {
      await createNotification({
        recipientId: log.host._id,
        title: 'Visitor Checked Out',
        message: `${log.visitor.name} has checked out (visit duration: ${durationMinutes} minutes).`,
        type: 'visitor_departed',
        email: log.host.email,
      });
    }

    await createAudit({
      user: req.user,
      action: 'VISITOR_CHECKED_OUT',
      category: 'CHECK_IN_OUT',
      targetType: 'CheckLog',
      targetId: log._id,
      details: {
        visitor: log.visitor ? log.visitor.name : '',
        durationMinutes,
        checkedOutBy: req.user.name,
      },
      req,
    });

    res.json({
      success: true,
      message: `${log.visitor ? log.visitor.name : 'Visitor'} checked out successfully. (Duration: ${durationMinutes} mins)`,
      data: log,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all visitors currently inside premises
// @route   GET /api/checklogs/on-premises
// @access  Private (Security, Admin, Host)
const getLiveOnPremises = async (req, res, next) => {
  try {
    let query = { status: 'checked_in' };

    // If host, filter to only their visitors
    if (req.user.role === 'host') {
      query.host = req.user._id;
    }

    const logs = await CheckLog.find(query)
      .populate('visitor')
      .populate('host', 'name email department phone organization location avatar')
      .populate('pass')
      .populate('appointment')
      .populate('checkedInBy', 'name email')
      .sort('-checkInTime');

    const now = new Date();
    const enrichedLogs = logs.map((log) => {
      const obj = log.toObject();
      const currentDurationMins = Math.round((now.getTime() - new Date(log.checkInTime).getTime()) / 60000);
      obj.currentDurationMins = currentDurationMins;

      // Check for overstay
      let isOverstay = false;
      let overdueMinutes = 0;
      if (log.appointment && log.appointment.expectedCheckOut) {
        const expectedEnd = new Date(log.appointment.expectedCheckOut);
        if (now > expectedEnd) {
          isOverstay = true;
          overdueMinutes = Math.round((now.getTime() - expectedEnd.getTime()) / 60000);
        }
      } else if (log.pass && log.pass.validUntil) {
        const validUntil = new Date(log.pass.validUntil);
        if (now > validUntil) {
          isOverstay = true;
          overdueMinutes = Math.round((now.getTime() - validUntil.getTime()) / 60000);
        }
      }

      obj.isOverstay = isOverstay;
      obj.overdueMinutes = overdueMinutes;
      return obj;
    });

    res.json({
      success: true,
      count: enrichedLogs.length,
      data: enrichedLogs,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get checklogs history with search, filters & export
// @route   GET /api/checklogs
// @access  Private
const getCheckLogs = async (req, res, next) => {
  try {
    const { status, dateFrom, dateTo, gate, search, format, page = 1, limit = 25 } = req.query;
    let query = {};

    if (req.user.role === 'host') {
      query.host = req.user._id;
    }

    if (status && status !== 'all') {
      query.status = status;
    }

    if (gate && gate !== 'all') {
      query.gate = gate;
    }

    if (dateFrom || dateTo) {
      query.checkInTime = {};
      if (dateFrom) query.checkInTime.$gte = new Date(new Date(dateFrom).setHours(0, 0, 0, 0));
      if (dateTo) query.checkInTime.$lte = new Date(new Date(dateTo).setHours(23, 59, 59, 999));
    }

    if (search) {
      // Find matching visitors
      const visitors = await Visitor.find({
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { phone: { $regex: search, $options: 'i' } },
          { company: { $regex: search, $options: 'i' } },
        ],
      }).select('_id');

      const passes = await Pass.find({
        passNumber: { $regex: search, $options: 'i' },
      }).select('_id');

      query.$or = [
        { visitor: { $in: visitors.map((v) => v._id) } },
        { pass: { $in: passes.map((p) => p._id) } },
      ];
    }

    // Export as CSV if format=csv
    if (format === 'csv') {
      const allLogs = await CheckLog.find(query)
        .populate('visitor')
        .populate('host')
        .populate('pass')
        .populate('checkedInBy')
        .sort('-checkInTime');

      const headers = ['Log ID,Pass Number,Visitor Name,Visitor Phone,Company,Host Name,Department,Gate,Check In,Check Out,Duration (Mins),Status\n'];
      const rows = allLogs.map((l) => [
        l._id,
        l.pass ? l.pass.passNumber : 'N/A',
        `"${(l.visitor ? l.visitor.name : '').replace(/"/g, '""')}"`,
        `"${l.visitor ? l.visitor.phone : ''}"`,
        `"${(l.visitor ? l.visitor.company : '').replace(/"/g, '""')}"`,
        `"${(l.host ? l.host.name : '').replace(/"/g, '""')}"`,
        `"${l.host ? l.host.department : ''}"`,
        `"${l.gate}"`,
        l.checkInTime ? new Date(l.checkInTime).toLocaleString() : '',
        l.checkOutTime ? new Date(l.checkOutTime).toLocaleString() : '',
        l.durationMinutes || 0,
        l.status,
      ].join(','));

      const csvContent = headers.concat(rows).join('\n');
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="PassHub_CheckLogs.csv"');
      return res.send(csvContent);
    }

    const count = await CheckLog.countDocuments(query);
    const logs = await CheckLog.find(query)
      .populate('visitor')
      .populate('host', 'name email department phone organization location avatar')
      .populate('pass')
      .populate('checkedInBy', 'name email')
      .populate('checkedOutBy', 'name email')
      .sort('-checkInTime')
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

// @desc    Get active overstay alerts
// @route   GET /api/checklogs/overstay-alerts
// @access  Private (Security, Admin)
const getOverstayAlerts = async (req, res, next) => {
  try {
    const logs = await CheckLog.find({ status: 'checked_in' })
      .populate('visitor')
      .populate('host')
      .populate('pass')
      .populate('appointment');

    const now = new Date();
    const overstays = [];

    for (const log of logs) {
      let isOverstay = false;
      let overdueMinutes = 0;
      let thresholdTime = null;

      if (log.appointment && log.appointment.expectedCheckOut) {
        thresholdTime = new Date(log.appointment.expectedCheckOut);
        if (now > thresholdTime) {
          isOverstay = true;
          overdueMinutes = Math.round((now.getTime() - thresholdTime.getTime()) / 60000);
        }
      } else if (log.pass && log.pass.validUntil) {
        thresholdTime = new Date(log.pass.validUntil);
        if (now > thresholdTime) {
          isOverstay = true;
          overdueMinutes = Math.round((now.getTime() - thresholdTime.getTime()) / 60000);
        }
      }

      if (isOverstay) {
        overstays.push({
          logId: log._id,
          passNumber: log.pass ? log.pass.passNumber : 'N/A',
          visitor: log.visitor,
          host: log.host,
          gate: log.gate,
          checkInTime: log.checkInTime,
          expectedCheckOut: thresholdTime,
          overdueMinutes,
          urgency: overdueMinutes > 60 ? 'HIGH' : 'MEDIUM',
        });
      }
    }

    res.json({
      success: true,
      count: overstays.length,
      data: overstays,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  checkIn,
  checkOut,
  getLiveOnPremises,
  getCheckLogs,
  getOverstayAlerts,
};
