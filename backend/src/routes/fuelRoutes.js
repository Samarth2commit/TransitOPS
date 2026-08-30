const express = require('express');
const router = express.Router();
const fuelController = require('../controllers/fuelController');
const { verifyToken } = require('../middleware/authMiddleware');

router.use(verifyToken);

router.get('/', fuelController.getAllFuelLogs);
router.post('/', fuelController.createFuelLog);

module.exports = router;
