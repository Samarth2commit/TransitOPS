const express = require('express');
const router = express.Router();
const tripController = require('../controllers/tripController');
const { verifyToken } = require('../middleware/authMiddleware');

router.use(verifyToken);

router.get('/', tripController.getAllTrips);
router.post('/', tripController.createTrip);
router.post('/:tripId/dispatch', tripController.dispatchTrip);
router.put('/:tripId/dispatch', tripController.dispatchTrip);
router.post('/:tripId/complete', tripController.completeTrip);
router.put('/:tripId/complete', tripController.completeTrip);
router.post('/:tripId/cancel', tripController.cancelTrip);
router.put('/:tripId/cancel', tripController.cancelTrip);

module.exports = router;

