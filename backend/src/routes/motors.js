const express = require('express');
const router = express.Router();
const motorController = require('../controllers/motorController');
const { authenticate } = require('../middleware/auth');
const { staffOnly, adminOnly } = require('../middleware/authorize');
const { validate } = require('../middleware/validate');
const { motorSchema, motorUpdateSchema, paginationSchema, idParamSchema } = require('../utils/validators');

router.use(authenticate);

router.get('/', staffOnly, validate(paginationSchema, 'query'), motorController.getAll);
router.get('/:id', staffOnly, validate(idParamSchema, 'params'), motorController.getById);
router.post('/', staffOnly, validate(motorSchema), motorController.create);
router.put('/:id', staffOnly, validate(idParamSchema, 'params'), motorController.update);
router.delete('/:id', adminOnly, validate(idParamSchema, 'params'), motorController.remove);

module.exports = router;
