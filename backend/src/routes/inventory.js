const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const { authenticate } = require('../middleware/auth');
const { staffOnly, adminOnly } = require('../middleware/authorize');
const { validate } = require('../middleware/validate');
const { inventorySchema, paginationSchema, idParamSchema } = require('../utils/validators');

router.use(authenticate);

router.get('/', staffOnly, validate(paginationSchema, 'query'), inventoryController.getAll);
router.get('/low-stock', staffOnly, inventoryController.getLowStock);
router.get('/:id', staffOnly, validate(idParamSchema, 'params'), inventoryController.getById);
router.post('/', adminOnly, validate(inventorySchema), inventoryController.create);
router.put('/:id', adminOnly, validate(idParamSchema, 'params'), inventoryController.update);
router.delete('/:id', adminOnly, validate(idParamSchema, 'params'), inventoryController.remove);

module.exports = router;
