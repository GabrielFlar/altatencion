const express = require('express');
const router = express.Router();
const workController = require('../controllers/workController');
const { authenticate } = require('../middleware/auth');
const { staffOnly } = require('../middleware/authorize');
const { validate } = require('../middleware/validate');
const { motorWorkSchema, idParamSchema } = require('../utils/validators');

router.use(authenticate, staffOnly);

router.get('/motor/:motorId', workController.getByMotor);
router.get('/:id', validate(idParamSchema, 'params'), workController.getById);
router.post('/', validate(motorWorkSchema), workController.create);
router.put('/:id', validate(idParamSchema, 'params'), workController.update);
router.delete('/:id', validate(idParamSchema, 'params'), workController.remove);

module.exports = router;
