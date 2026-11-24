const mongoose = require('mongoose');

const visitorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Visitor name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Visitor email is required'],
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Visitor phone number is required'],
      trim: true,
    },
    company: {
      type: String,
      trim: true,
      default: 'Independent / Self',
    },
    idProofType: {
      type: String,
      enum: ['National ID / Aadhaar', 'Passport', 'Driving License', 'Employee ID', 'Other Govt ID'],
      default: 'National ID / Aadhaar',
    },
    idProofNumber: {
      type: String,
      trim: true,
    },
    photo: {
      type: String,
      default: '', // URL or base64 or relative upload path
    },
    address: {
      type: String,
      trim: true,
    },
    isOtpVerified: {
      type: Boolean,
      default: false,
    },
    otpCode: {
      type: String,
    },
    otpExpiresAt: {
      type: Date,
    },
    notes: {
      type: String,
    },
    registeredUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Visitor', visitorSchema);
