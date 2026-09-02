const express = require('express');
const router = express.Router();
const driverController = require('../controllers/driverController');
const { verifyToken } = require('../middleware/authMiddleware');

router.use(verifyToken);

router.get('/', driverController.getAllDrivers);
router.get('/:id', driverController.getDriver);
router.post('/', driverController.createDriver);
router.put('/:id', driverController.updateDriver);
router.delete('/:id', driverController.deleteDriver);

module.exports = router;
