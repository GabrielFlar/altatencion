const express = require('express');
const router = express.Router();
const mediaController = require('../controllers/mediaController');
const { authenticate } = require('../middleware/auth');
const { staffOnly } = require('../middleware/authorize');
const { upload } = require('../middleware/upload');

router.use(authenticate, staffOnly);

router.get('/motor/:motorId', mediaController.getByMotor);
router.post('/upload/:motorId', upload.array('files', 10), mediaController.upload);
router.delete('/:id', mediaController.remove);

module.exports = router;
