const crypto = require('crypto');
const Pass = require('../models/Pass');
const Appointment = require('../models/Appointment');
const Visitor = require('../models/Visitor');
const User = require('../models/User');
const { generateQRCodeDataURL } = require('../services/qrService');
const { generateVisitorBadgePDF } = require('../services/pdfService');
const { createAudit } = require('../middleware/authMiddleware');

/**
 * Helper to generate and persist a Pass document
 */
const createPassDocument = async ({ appointment, visitor, host }) => {
  // Generate human-readable pass number: VP-YYYYMMDD-XXXX
  const todayStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const passNumber = `VP-${todayStr}-${randomSuffix}`;

  // Generate secure token for verification
  const verificationToken = crypto.randomBytes(16).toString('hex');

  // Validity window (from appointment checkin or now until checkout + 1 hour grace)
  const validFrom = appointment.expectedCheckIn || new Date();
  const validUntil = appointment.expectedCheckOut
    ? new Date(new Date(appointment.expectedCheckOut).getTime() + 60 * 60 * 1000)
    : new Date(Date.now() + 8 * 60 * 60 * 1000);

  // Payload encoded into QR Code
  const qrPayload = JSON.stringify({
    passNumber,
    token: verificationToken,
    visitorId: visitor._id.toString(),
    visitorName: visitor.name,
    hostId: host._id.toString(),
    hostName: host.name,
    validUntil: validUntil.toISOString(),
  });

  const qrCodeImage = await generateQRCodeDataURL(qrPayload);

  // Define access zones based on department/location
  const accessZones = ['Main Lobby', 'Visitor Lounge', appointment.department || 'General'];

  const pass = await Pass.create({
    passNumber,
    appointment: appointment._id,
    visitor: visitor._id,
    host: host._id,
    qrCodeData: qrPayload,
    qrCodeImage,
    validFrom,
    validUntil,
    accessZones,
    verificationToken,
    status: 'active',
  });

  return pass;
};

// @desc    Get pass by ID
// @route   GET /api/passes/:id
// @access  Private / Visitor
const getPassById = async (req, res, next) => {
  try {
    const pass = await Pass.findById(req.params.id)
      .populate('visitor')
      .populate('host', 'name email department phone organization location avatar')
      .populate('appointment');

    if (!pass) {
      return res.status(404).json({ success: false, message: 'Pass not found' });
    }

    res.json({ success: true, data: pass });
  } catch (err) {
    next(err);
  }
};

// @desc    Public access to digital pass (for visitor email link or smartphone view)
// @route   GET /api/passes/public/:id
// @access  Public
const getPublicPass = async (req, res, next) => {
  try {
    const pass = await Pass.findById(req.params.id)
      .populate('visitor')
      .populate('host', 'name email department phone organization location avatar')
      .populate('appointment');

    if (!pass) {
      return res.status(404).json({ success: false, message: 'Pass not found or invalid' });
    }

    res.json({ success: true, data: pass });
  } catch (err) {
    next(err);
  }
};

// @desc    Verify QR Code payload scanned at gate
// @route   POST /api/passes/verify
// @access  Private (Security, Admin)
const verifyPassByQr = async (req, res, next) => {
  try {
    const { qrData, passNumber, token } = req.body;

    let searchPassNumber = passNumber;
    let searchToken = token;

    if (qrData) {
      try {
        const parsed = typeof qrData === 'string' ? JSON.parse(qrData) : qrData;
        searchPassNumber = parsed.passNumber || searchPassNumber;
        searchToken = parsed.token || searchToken;
      } catch (e) {
        // Fallback: qrData might be plain passNumber
        searchPassNumber = qrData.trim();
      }
    }

    if (!searchPassNumber) {
      return res.status(400).json({ success: false, message: 'Invalid QR scan data or pass number' });
    }

    const pass = await Pass.findOne({ passNumber: searchPassNumber })
      .populate('visitor')
      .populate('host', 'name email department phone organization location avatar')
      .populate('appointment');

    if (!pass) {
      return res.status(404).json({ success: false, isValid: false, message: 'Pass does not exist' });
    }

    const now = new Date();
    let isExpired = now > new Date(pass.validUntil);
    let isNotYetValid = now < new Date(new Date(pass.validFrom).getTime() - 30 * 60 * 1000); // 30 min early checkin allowed

    let isValid = pass.status === 'active' && !isExpired;

    let reason = 'Pass is valid and active for entry.';
    if (pass.status === 'revoked') {
      isValid = false;
      reason = 'This pass has been REVOKED by security or administration.';
    } else if (pass.status === 'expired' || isExpired) {
      isValid = false;
      reason = `This pass expired on ${new Date(pass.validUntil).toLocaleString()}.`;
    } else if (isNotYetValid) {
      isValid = false;
      reason = `This pass is scheduled for ${new Date(pass.validFrom).toLocaleString()} (too early).`;
    }

    res.json({
      success: true,
      isValid,
      reason,
      data: pass,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Generate and stream PDF badge
// @route   GET /api/passes/:id/badge
// @access  Public / Private
const downloadBadgePdf = async (req, res, next) => {
  try {
    const pass = await Pass.findById(req.params.id)
      .populate('visitor')
      .populate('host')
      .populate('appointment');

    if (!pass) {
      return res.status(404).json({ success: false, message: 'Pass not found' });
    }

    const pdfBuffer = await generateVisitorBadgePDF(pass);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="PassHub_Badge_${pass.passNumber}.pdf"`);
    res.send(pdfBuffer);
  } catch (err) {
    next(err);
  }
};

// @desc    Revoke pass
// @route   PUT /api/passes/:id/revoke
// @access  Private (Security, Admin)
const revokePass = async (req, res, next) => {
  try {
    const pass = await Pass.findById(req.params.id);
    if (!pass) {
      return res.status(404).json({ success: false, message: 'Pass not found' });
    }

    pass.status = 'revoked';
    await pass.save();

    await createAudit({
      user: req.user,
      action: 'PASS_REVOKED',
      category: 'PASS',
      targetType: 'Pass',
      targetId: pass._id,
      details: { passNumber: pass.passNumber, reason: req.body.reason || 'Security revocation' },
      req,
    });

    res.json({ success: true, message: 'Pass has been revoked', data: pass });
  } catch (err) {
    next(err);
  }
};

// @desc    List all passes with filters
// @route   GET /api/passes
// @access  Private (Admin, Security, Host)
const getPasses = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    let query = {};

    if (req.user.role === 'host') {
      query.host = req.user._id;
    } else if (req.user.role === 'visitor') {
      const visitorRecords = await Visitor.find({
        $or: [{ registeredUser: req.user._id }, { email: req.user.email }],
      }).select('_id');
      query.visitor = { $in: visitorRecords.map((v) => v._id) };
    }

    if (status && status !== 'all') {
      query.status = status;
    }

    if (search) {
      query.passNumber = { $regex: search, $options: 'i' };
    }

    const count = await Pass.countDocuments(query);
    const passes = await Pass.find(query)
      .populate('visitor')
      .populate('host', 'name email department phone organization location avatar')
      .populate('appointment')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      count,
      page: Number(page),
      pages: Math.ceil(count / limit),
      data: passes,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createPassDocument,
  getPassById,
  getPublicPass,
  verifyPassByQr,
  downloadBadgePdf,
  revokePass,
  getPasses,
};
