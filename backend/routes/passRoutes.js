const express = require('express');
const router = express.Router();
const {
  getPassById,
  getPublicPass,
  verifyPassByQr,
  downloadBadgePdf,
  revokePass,
  getPasses,
} = require('../controllers/passController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, getPasses);
router.get('/public/:id', getPublicPass);
router.get('/:id/badge', downloadBadgePdf);
router.post('/verify', protect, authorize('admin', 'security'), verifyPassByQr);
router.put('/:id/revoke', protect, authorize('admin', 'security'), revokePass);
router.get('/:id', protect, getPassById);

module.exports = router;
