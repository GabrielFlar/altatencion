const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticate } = require('../middleware/auth');
const { staffOnly, adminOnly } = require('../middleware/authorize');
const { validate } = require('../middleware/validate');
const { repairOrderSchema, repairOrderUpdateSchema, paginationSchema, idParamSchema } = require('../utils/validators');

router.use(authenticate);

router.get('/', staffOnly, validate(paginationSchema, 'query'), orderController.getAll);
router.get('/:id', staffOnly, validate(idParamSchema, 'params'), orderController.getById);
router.post('/', adminOnly, validate(repairOrderSchema), orderController.create);
router.put('/:id', staffOnly, validate(idParamSchema, 'params'), orderController.update);

module.exports = router;
