const express = require('express');
const router = express.Router();
const {
  getAnalytics,
  getAuditLogs,
  getUsers,
  createUser,
  updateUser,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.use(authorize('admin'));

router.get('/analytics', getAnalytics);
router.get('/audit-logs', getAuditLogs);
router.get('/users', getUsers);
router.post('/users', createUser);
router.put('/users/:id', updateUser);

module.exports = router;
