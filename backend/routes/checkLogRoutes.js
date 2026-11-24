const express = require('express');
const router = express.Router();
const {
  checkIn,
  checkOut,
  getLiveOnPremises,
  getCheckLogs,
  getOverstayAlerts,
} = require('../controllers/checkLogController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/checkin', protect, authorize('admin', 'security'), checkIn);
router.post('/checkout', protect, authorize('admin', 'security'), checkOut);
router.get('/on-premises', protect, getLiveOnPremises);
router.get('/overstay-alerts', protect, authorize('admin', 'security'), getOverstayAlerts);
router.get('/', protect, getCheckLogs);

module.exports = router;
