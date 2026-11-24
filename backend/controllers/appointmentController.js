const Appointment = require('../models/Appointment');
const Visitor = require('../models/Visitor');
const User = require('../models/User');
const { createNotification } = require('../services/notificationService');
const { createAudit } = require('../middleware/authMiddleware');
const { createPassDocument } = require('./passController');

// @desc    Create an appointment / Pre-registration / Host Invite
// @route   POST /api/appointments
// @access  Public (for visitor pre-reg) or Private (Host/Admin/Security)
const createAppointment = async (req, res, next) => {
  try {
    const {
      visitorId,
      visitorName,
      visitorEmail,
      visitorPhone,
      visitorCompany,
      idProofType,
      idProofNumber,
      photo,
      hostId,
      purpose,
      department,
      location,
      visitDate,
      expectedCheckIn,
      expectedCheckOut,
      inviteType, // 'visitor_requested', 'host_invited', 'walk_in'
      notes,
    } = req.body;

    // Validate host
    const host = await User.findById(hostId);
    if (!host) {
      return res.status(404).json({ success: false, message: 'Designated host employee not found' });
    }

    // Resolve or create visitor
    let visitor;
    if (visitorId) {
      visitor = await Visitor.findById(visitorId);
    } else if (visitorEmail || visitorPhone) {
      visitor = await Visitor.findOne({
        $or: [
          ...(visitorEmail ? [{ email: visitorEmail.toLowerCase().trim() }] : []),
          ...(visitorPhone ? [{ phone: visitorPhone.trim() }] : []),
        ],
      });
    }

    if (!visitor) {
      if (!visitorName || !visitorEmail || !visitorPhone) {
        return res.status(400).json({ success: false, message: 'Visitor name, email, and phone are required' });
      }
      visitor = await Visitor.create({
        name: visitorName,
        email: visitorEmail.toLowerCase().trim(),
        phone: visitorPhone.trim(),
        company: visitorCompany || 'Guest',
        idProofType: idProofType || 'National ID / Aadhaar',
        idProofNumber,
        photo: photo || '',
        registeredUser: req.user ? req.user._id : null,
      });
    }

    // Determine initial status based on who initiated the appointment
    let initialStatus = 'pending';
    let effectiveInviteType = inviteType || 'visitor_requested';

    if (req.user) {
      if (req.user.role === 'host' || req.user.role === 'admin' || req.user.role === 'security') {
        // If host/admin invites visitor or security does walk-in, approve immediately
        initialStatus = 'approved';
        if (req.user.role === 'security') {
          effectiveInviteType = 'walk_in';
        } else if (effectiveInviteType !== 'walk_in') {
          effectiveInviteType = 'host_invited';
        }
      }
    }

    const startDateTime = expectedCheckIn ? new Date(expectedCheckIn) : new Date(visitDate);
    const endDateTime = expectedCheckOut ? new Date(expectedCheckOut) : new Date(startDateTime.getTime() + 2 * 60 * 60 * 1000); // 2 hours default

    const appointment = await Appointment.create({
      visitor: visitor._id,
      host: host._id,
      purpose: purpose || 'Business Meeting',
      department: department || host.department || 'General',
      location: location || host.location || 'Main Campus - Tower A',
      visitDate: new Date(visitDate || expectedCheckIn),
      expectedCheckIn: startDateTime,
      expectedCheckOut: endDateTime,
      status: initialStatus,
      inviteType: effectiveInviteType,
      notes: notes || '',
    });

    let pass = null;
    // If auto-approved, issue pass immediately
    if (initialStatus === 'approved') {
      pass = await createPassDocument({
        appointment,
        visitor,
        host,
      });
      appointment.pass = pass._id;
      await appointment.save();

      // Notify visitor
      await createNotification({
        recipientId: visitor.registeredUser || host._id,
        title: 'Visitor Pass Approved & Issued',
        message: `Your visitor pass (${pass.passNumber}) to visit ${host.name} on ${new Date(startDateTime).toLocaleDateString()} has been generated.`,
        type: 'pass_issued',
        email: visitor.email,
        phone: visitor.phone,
        link: `/pass/${pass._id}`,
        metadata: { passId: pass._id, passNumber: pass.passNumber },
      });
    } else {
      // Notify host of pending appointment request
      await createNotification({
        recipientId: host._id,
        title: 'New Visitor Request Pending Approval',
        message: `${visitor.name} (${visitor.company}) requested a visit for "${appointment.purpose}" on ${new Date(startDateTime).toLocaleDateString()}.`,
        type: 'approval_request',
        email: host.email,
        link: `/host/approvals`,
        metadata: { appointmentId: appointment._id },
      });
    }

    await createAudit({
      user: req.user,
      action: 'APPOINTMENT_CREATED',
      category: 'APPOINTMENT',
      targetType: 'Appointment',
      targetId: appointment._id,
      details: { visitor: visitor.name, host: host.name, status: appointment.status },
      req,
    });

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('visitor')
      .populate('host', 'name email department phone organization location avatar')
      .populate('pass');

    res.status(201).json({
      success: true,
      data: populatedAppointment,
      pass,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get appointments with role-based filtering & pagination
// @route   GET /api/appointments
// @access  Private
const getAppointments = async (req, res, next) => {
  try {
    const { status, date, search, page = 1, limit = 20 } = req.query;
    let query = {};

    // Role-based restrictions
    if (req.user.role === 'host') {
      query.host = req.user._id;
    } else if (req.user.role === 'visitor') {
      const visitorRecords = await Visitor.find({
        $or: [{ registeredUser: req.user._id }, { email: req.user.email }],
      }).select('_id');
      const visitorIds = visitorRecords.map((v) => v._id);
      query.visitor = { $in: visitorIds };
    }
    // Admin & Security see all appointments

    if (status && status !== 'all') {
      query.status = status;
    }

    if (date) {
      const selected = new Date(date);
      const startOfDay = new Date(selected.setHours(0, 0, 0, 0));
      const endOfDay = new Date(selected.setHours(23, 59, 59, 999));
      query.visitDate = { $gte: startOfDay, $lte: endOfDay };
    }

    const count = await Appointment.countDocuments(query);
    const appointments = await Appointment.find(query)
      .populate('visitor')
      .populate('host', 'name email department phone organization location avatar')
      .populate('pass')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      count,
      page: Number(page),
      pages: Math.ceil(count / limit),
      data: appointments,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single appointment
// @route   GET /api/appointments/:id
// @access  Private
const getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('visitor')
      .populate('host', 'name email department phone organization location avatar')
      .populate('pass');

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    res.json({ success: true, data: appointment });
  } catch (err) {
    next(err);
  }
};

// @desc    Approve appointment & generate pass
// @route   PUT /api/appointments/:id/approve
// @access  Private (Host, Admin, Security)
const approveAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('visitor')
      .populate('host');

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    // Check authorization: must be the host, admin, or security
    if (
      req.user.role === 'host' &&
      appointment.host._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'You can only approve visits assigned to you' });
    }

    appointment.status = 'approved';
    appointment.rejectionReason = '';

    // Issue pass if not already created
    let pass = null;
    if (!appointment.pass) {
      pass = await createPassDocument({
        appointment,
        visitor: appointment.visitor,
        host: appointment.host,
      });
      appointment.pass = pass._id;
    }

    await appointment.save();

    // Send notifications to visitor
    await createNotification({
      recipientId: appointment.visitor.registeredUser || appointment.host._id,
      title: 'Appointment Approved - Pass Ready',
      message: `Your visit with ${appointment.host.name} on ${new Date(appointment.visitDate).toLocaleDateString()} has been approved. Digital pass generated.`,
      type: 'pass_issued',
      email: appointment.visitor.email,
      phone: appointment.visitor.phone,
      link: pass ? `/pass/${pass._id}` : `/visitor/passes`,
    });

    await createAudit({
      user: req.user,
      action: 'APPOINTMENT_APPROVED',
      category: 'APPOINTMENT',
      targetType: 'Appointment',
      targetId: appointment._id,
      details: { visitor: appointment.visitor.name, approvedBy: req.user.name },
      req,
    });

    res.json({
      success: true,
      message: 'Appointment approved successfully and pass issued.',
      data: appointment,
      pass,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Reject appointment
// @route   PUT /api/appointments/:id/reject
// @access  Private (Host, Admin, Security)
const rejectAppointment = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const appointment = await Appointment.findById(req.params.id)
      .populate('visitor')
      .populate('host');

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    if (
      req.user.role === 'host' &&
      appointment.host._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'You can only reject visits assigned to you' });
    }

    appointment.status = 'rejected';
    appointment.rejectionReason = reason || 'Host unavailable or request not approved';
    await appointment.save();

    // Notify visitor
    await createNotification({
      recipientId: appointment.visitor.registeredUser || appointment.host._id,
      title: 'Appointment Request Rejected',
      message: `Your appointment request with ${appointment.host.name} was rejected. Reason: ${appointment.rejectionReason}`,
      type: 'system',
      email: appointment.visitor.email,
      phone: appointment.visitor.phone,
    });

    await createAudit({
      user: req.user,
      action: 'APPOINTMENT_REJECTED',
      category: 'APPOINTMENT',
      targetType: 'Appointment',
      targetId: appointment._id,
      details: { reason: appointment.rejectionReason, rejectedBy: req.user.name },
      req,
    });

    res.json({
      success: true,
      message: 'Appointment rejected.',
      data: appointment,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Cancel appointment
// @route   PUT /api/appointments/:id/cancel
// @access  Private
const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    res.json({ success: true, message: 'Appointment cancelled', data: appointment });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createAppointment,
  getAppointments,
  getAppointmentById,
  approveAppointment,
  rejectAppointment,
  cancelAppointment,
};
