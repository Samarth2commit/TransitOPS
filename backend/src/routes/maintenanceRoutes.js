const express = require('express');
const router = express.Router();
const maintenanceController = require('../controllers/maintenanceController');
const { verifyToken } = require('../middleware/authMiddleware');

router.use(verifyToken);

router.get('/', maintenanceController.getAllMaintenance);
router.post('/', maintenanceController.createMaintenance);
router.post('/:id/complete', maintenanceController.completeMaintenance);

module.exports = router;
