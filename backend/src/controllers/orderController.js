const { Op } = require('sequelize');
const { RepairOrder, Motor, Customer, User } = require('../models');
const { logActivity } = require('../utils/activityLogger');

async function getAll(req, res, next) {
  try {
    const { page, limit, sort, order, search, status } = req.query;
    const offset = (page - 1) * limit;
    const where = {};
    if (status) where.status = status;
    if (search) where[Op.or] = [{ order_number: { [Op.like]: `%${search}%` } }];

    const { count, rows } = await RepairOrder.findAndCountAll({
      where,
      include: [
        { model: Motor, as: 'motor', attributes: ['id', 'brand', 'model'] },
        { model: Customer, as: 'customer', attributes: ['id', 'contact_name', 'company_name'] },
        { model: User, as: 'worker', attributes: ['id', 'name'] },
      ],
      order: [[sort, order.toUpperCase()]], limit, offset, distinct: true,
    });

    res.json({ success: true, data: { orders: rows, pagination: { total: count, page, limit, totalPages: Math.ceil(count / limit) } } });
  } catch (error) { next(error); }
}

async function getById(req, res, next) {
  try {
    const order = await RepairOrder.findByPk(req.params.id, {
      include: [
        { model: Motor, as: 'motor' },
        { model: Customer, as: 'customer' },
        { model: User, as: 'worker', attributes: ['id', 'name', 'email'] },
      ],
    });
    if (!order) return res.status(404).json({ success: false, message: 'Orden no encontrada.' });
    res.json({ success: true, data: { order } });
  } catch (error) { next(error); }
}

async function create(req, res, next) {
  try {
    // Auto-generate order number
    const year = new Date().getFullYear();
    const lastOrder = await RepairOrder.findOne({ where: { order_number: { [Op.like]: `ORD-${year}-%` } }, order: [['id', 'DESC']] });
    let seq = 1;
    if (lastOrder) {
      const parts = lastOrder.order_number.split('-');
      seq = parseInt(parts[2], 10) + 1;
    }
    req.body.order_number = `ORD-${year}-${String(seq).padStart(3, '0')}`;

    const order = await RepairOrder.create(req.body);
    await logActivity(req.user.id, 'order', order.id, 'created', `Orden ${order.order_number} creada`);
    res.status(201).json({ success: true, message: 'Orden creada.', data: { order } });
  } catch (error) { next(error); }
}

async function update(req, res, next) {
  try {
    const order = await RepairOrder.findByPk(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Orden no encontrada.' });
    const oldStatus = order.status;
    await order.update(req.body);
    if (req.body.status && req.body.status !== oldStatus) {
      await logActivity(req.user.id, 'order', order.id, 'status_changed', `${oldStatus} → ${order.status}`);
      if (order.status === 'completada' && !order.completed_at) await order.update({ completed_at: new Date() });
    } else {
      await logActivity(req.user.id, 'order', order.id, 'updated', 'Orden actualizada');
    }
    res.json({ success: true, message: 'Orden actualizada.', data: { order } });
  } catch (error) { next(error); }
}

module.exports = { getAll, getById, create, update };
