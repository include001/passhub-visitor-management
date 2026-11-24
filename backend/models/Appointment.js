const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    visitor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Visitor',
      required: true,
    },
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    purpose: {
      type: String,
      required: [true, 'Purpose of visit is required'],
      enum: [
        'Business Meeting',
        'Interview / Recruitment',
        'Vendor / Supplier Visit',
        'Delivery / Courier',
        'Maintenance & Repairs',
        'Client Presentation',
        'Audit / Inspection',
        'Personal Visit',
        'Other',
      ],
      default: 'Business Meeting',
    },
    department: {
      type: String,
      default: 'Engineering',
    },
    location: {
      type: String,
      default: 'Main Campus - Tower A, Floor 3',
    },
    visitDate: {
      type: Date,
      required: true,
    },
    expectedCheckIn: {
      type: Date,
      required: true,
    },
    expectedCheckOut: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'completed', 'cancelled'],
      default: 'pending',
    },
    inviteType: {
      type: String,
      enum: ['visitor_requested', 'host_invited', 'walk_in'],
      default: 'visitor_requested',
    },
    rejectionReason: {
      type: String,
      default: '',
    },
    notes: {
      type: String,
      default: '',
    },
    pass: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Pass',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
