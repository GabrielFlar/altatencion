const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { authenticate } = require('../middleware/auth');
const { adminOnly } = require('../middleware/authorize');

router.use(authenticate, adminOnly);
router.get('/metrics', dashboardController.getMetrics);

module.exports = router;
