const express = require('express');
const router = express.Router();
const qrController = require('../controllers/qrController');
const { verifyToken } = require('../middleware/authMiddleware');

router.use(verifyToken);

router.post('/checkin', qrController.checkIn);
router.post('/checkout', qrController.checkOut);

module.exports = router;
