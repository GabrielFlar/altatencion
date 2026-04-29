const { Op } = require('sequelize');
const { Inventory } = require('../models');
const { logActivity } = require('../utils/activityLogger');

async function getAll(req, res, next) {
  try {
    const { page, limit, sort, order, search } = req.query;
    const offset = (page - 1) * limit;
    const where = {};
    if (search) where[Op.or] = [{ name: { [Op.like]: `%${search}%` } }, { sku: { [Op.like]: `%${search}%` } }, { category: { [Op.like]: `%${search}%` } }];

    const { count, rows } = await Inventory.findAndCountAll({ where, order: [[sort, order.toUpperCase()]], limit, offset });
    res.json({ success: true, data: { items: rows, pagination: { total: count, page, limit, totalPages: Math.ceil(count / limit) } } });
  } catch (error) { next(error); }
}

async function getById(req, res, next) {
  try {
    const item = await Inventory.findByPk(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Pieza no encontrada.' });
    res.json({ success: true, data: { item } });
  } catch (error) { next(error); }
}

async function create(req, res, next) {
  try {
    const item = await Inventory.create(req.body);
    await logActivity(req.user.id, 'motor', item.id, 'inventory_added', `Pieza: ${item.name}`);
    res.status(201).json({ success: true, message: 'Pieza agregada.', data: { item } });
  } catch (error) { next(error); }
}

async function update(req, res, next) {
  try {
    const item = await Inventory.findByPk(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Pieza no encontrada.' });
    await item.update(req.body);
    res.json({ success: true, message: 'Pieza actualizada.', data: { item } });
  } catch (error) { next(error); }
}

async function remove(req, res, next) {
  try {
    const item = await Inventory.findByPk(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Pieza no encontrada.' });
    await item.destroy();
    res.json({ success: true, message: 'Pieza eliminada.' });
  } catch (error) { next(error); }
}

async function getLowStock(req, res, next) {
  try {
    const items = await Inventory.findAll({ where: { quantity: { [Op.lte]: sequelize.col('min_stock') } } });
    res.json({ success: true, data: { items } });
  } catch (error) { next(error); }
}

const sequelize = require('../config/database');
module.exports = { getAll, getById, create, update, remove, getLowStock };
