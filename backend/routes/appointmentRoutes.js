const express = require('express');
const router = express.Router();
const {
  createAppointment,
  getAppointments,
  getAppointmentById,
  approveAppointment,
  rejectAppointment,
  cancelAppointment,
} = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Public or authenticated appointment creation (visitor pre-registration or host invite)
// Optional protect: if token present, middleware attaches user
const optionalAuth = (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    return protect(req, res, next);
  }
  next();
};

router.post('/', optionalAuth, createAppointment);
router.get('/', protect, getAppointments);
router.get('/:id', protect, getAppointmentById);
router.put('/:id/approve', protect, authorize('admin', 'security', 'host'), approveAppointment);
router.put('/:id/reject', protect, authorize('admin', 'security', 'host'), rejectAppointment);
router.put('/:id/cancel', protect, cancelAppointment);

module.exports = router;
