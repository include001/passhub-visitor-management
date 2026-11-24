const express = require('express');
const router = express.Router();
const {
  registerVisitor,
  requestOtp,
  verifyOtp,
  getVisitors,
  getVisitorById,
} = require('../controllers/visitorController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Public or authenticated visitor registration
router.post('/', upload.single('photo'), registerVisitor);
router.post('/:id/otp-request', requestOtp);
router.post('/:id/otp-verify', verifyOtp);

// Authenticated staff endpoints
router.get('/', protect, authorize('admin', 'security', 'host'), getVisitors);
router.get('/:id', getVisitorById);

module.exports = router;
