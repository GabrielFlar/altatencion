const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const { authenticate } = require('../middleware/auth');
const { staffOnly, adminOnly } = require('../middleware/authorize');
const { validate } = require('../middleware/validate');
const { customerSchema, customerUpdateSchema, paginationSchema, idParamSchema } = require('../utils/validators');

router.use(authenticate);

router.get('/', staffOnly, validate(paginationSchema, 'query'), customerController.getAll);
router.get('/:id', staffOnly, validate(idParamSchema, 'params'), customerController.getById);
router.post('/', staffOnly, validate(customerSchema), customerController.create);
router.put('/:id', staffOnly, validate(idParamSchema, 'params'), customerController.update);
router.delete('/:id', adminOnly, validate(idParamSchema, 'params'), customerController.remove);

module.exports = router;
