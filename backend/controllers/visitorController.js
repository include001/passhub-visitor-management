const Visitor = require('../models/Visitor');
const { sendVisitorOTP, verifyVisitorOTP } = require('../services/otpService');
const { createAudit } = require('../middleware/authMiddleware');

// @desc    Register or update a visitor record
// @route   POST /api/visitors
// @access  Public / Private
const registerVisitor = async (req, res, next) => {
  try {
    const { name, email, phone, company, idProofType, idProofNumber, address, notes, photo } = req.body;

    if (!name || !email || !phone) {
      return res.status(400).json({ success: false, message: 'Name, email, and phone are required' });
    }

    let visitorPhoto = photo || '';
    if (req.file) {
      visitorPhoto = `/uploads/${req.file.filename}`;
    }

    // Check if visitor already exists with same email or phone
    let visitor = await Visitor.findOne({
      $or: [{ email: email.toLowerCase().trim() }, { phone: phone.trim() }],
    });

    if (visitor) {
      // Update details
      visitor.name = name;
      visitor.company = company || visitor.company;
      visitor.idProofType = idProofType || visitor.idProofType;
      visitor.idProofNumber = idProofNumber || visitor.idProofNumber;
      visitor.address = address || visitor.address;
      visitor.notes = notes || visitor.notes;
      if (visitorPhoto) visitor.photo = visitorPhoto;
      if (req.user) visitor.registeredUser = req.user._id;

      await visitor.save();
    } else {
      visitor = await Visitor.create({
        name,
        email: email.toLowerCase().trim(),
        phone: phone.trim(),
        company: company || 'Independent / Guest',
        idProofType: idProofType || 'National ID / Aadhaar',
        idProofNumber,
        address,
        notes,
        photo: visitorPhoto,
        registeredUser: req.user ? req.user._id : null,
      });
    }

    await createAudit({
      user: req.user,
      action: 'VISITOR_REGISTERED',
      category: 'CHECK_IN_OUT',
      targetType: 'Visitor',
      targetId: visitor._id,
      details: { name: visitor.name, email: visitor.email, phone: visitor.phone },
      req,
    });

    res.status(201).json({
      success: true,
      data: visitor,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Request OTP for phone/email verification
// @route   POST /api/visitors/:id/otp-request
// @access  Public
const requestOtp = async (req, res, next) => {
  try {
    const visitor = await Visitor.findById(req.params.id);
    if (!visitor) {
      return res.status(404).json({ success: false, message: 'Visitor not found' });
    }

    const otp = await sendVisitorOTP(visitor);

    res.json({
      success: true,
      message: 'Verification OTP has been sent via SMS/Email.',
      // In development mode, we can also include the OTP in the response for convenience
      devOtp: process.env.NODE_ENV !== 'production' ? otp : undefined,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Verify OTP
// @route   POST /api/visitors/:id/otp-verify
// @access  Public
const verifyOtp = async (req, res, next) => {
  try {
    const { otp } = req.body;
    if (!otp) {
      return res.status(400).json({ success: false, message: 'OTP code is required' });
    }

    const visitor = await Visitor.findById(req.params.id);
    if (!visitor) {
      return res.status(404).json({ success: false, message: 'Visitor not found' });
    }

    const result = await verifyVisitorOTP(visitor, otp);
    if (!result.success) {
      return res.status(400).json({ success: false, message: result.message });
    }

    res.json({
      success: true,
      message: 'Visitor identity verified successfully!',
      data: visitor,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all visitors with search & pagination
// @route   GET /api/visitors
// @access  Private (Admin, Security, Host)
const getVisitors = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
      ];
    }

    const count = await Visitor.countDocuments(query);
    const visitors = await Visitor.find(query)
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      count,
      page: Number(page),
      pages: Math.ceil(count / limit),
      data: visitors,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single visitor by ID
// @route   GET /api/visitors/:id
// @access  Private / Public
const getVisitorById = async (req, res, next) => {
  try {
    const visitor = await Visitor.findById(req.params.id);
    if (!visitor) {
      return res.status(404).json({ success: false, message: 'Visitor not found' });
    }
    res.json({ success: true, data: visitor });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  registerVisitor,
  requestOtp,
  verifyOtp,
  getVisitors,
  getVisitorById,
};
