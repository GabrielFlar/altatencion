/**
 * Customer Controller
 * CRUD operations for customers with activity logging.
 */
const { Op } = require('sequelize');
const { Customer, Motor, User } = require('../models');
const { logActivity } = require('../utils/activityLogger');

/**
 * GET /api/customers
 */
async function getAll(req, res, next) {
  try {
    const { page, limit, sort, order, search } = req.query;
    const offset = (page - 1) * limit;

    const where = { is_active: true };
    if (search) {
      where[Op.or] = [
        { contact_name: { [Op.like]: `%${search}%` } },
        { company_name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { phone: { [Op.like]: `%${search}%` } },
      ];
    }

    const { count, rows } = await Customer.findAndCountAll({
      where,
      include: [
        { model: Motor, as: 'motors', attributes: ['id', 'brand', 'model', 'status'] },
      ],
      order: [[sort, order.toUpperCase()]],
      limit,
      offset,
      distinct: true,
    });

    res.json({
      success: true,
      data: {
        customers: rows,
        pagination: {
          total: count,
          page,
          limit,
          totalPages: Math.ceil(count / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/customers/:id
 */
async function getById(req, res, next) {
  try {
    const customer = await Customer.findByPk(req.params.id, {
      include: [
        {
          model: Motor,
          as: 'motors',
          attributes: ['id', 'brand', 'model', 'serial_number', 'status', 'vehicle_brand', 'vehicle_model'],
        },
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
      ],
    });

    if (!customer || !customer.is_active) {
      return res.status(404).json({
        success: false,
        message: 'Cliente no encontrado.',
      });
    }

    res.json({ success: true, data: { customer } });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/customers
 */
async function create(req, res, next) {
  try {
    const customer = await Customer.create(req.body);

    await logActivity(req.user.id, 'customer', customer.id, 'created', `Cliente creado: ${customer.contact_name}`);

    res.status(201).json({
      success: true,
      message: 'Cliente creado exitosamente.',
      data: { customer },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/customers/:id
 */
async function update(req, res, next) {
  try {
    const customer = await Customer.findByPk(req.params.id);

    if (!customer || !customer.is_active) {
      return res.status(404).json({
        success: false,
        message: 'Cliente no encontrado.',
      });
    }

    await customer.update(req.body);

    await logActivity(req.user.id, 'customer', customer.id, 'updated', `Cliente actualizado: ${customer.contact_name}`);

    res.json({
      success: true,
      message: 'Cliente actualizado exitosamente.',
      data: { customer },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/customers/:id (soft delete)
 */
async function remove(req, res, next) {
  try {
    const customer = await Customer.findByPk(req.params.id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Cliente no encontrado.',
      });
    }

    await customer.update({ is_active: false });

    await logActivity(req.user.id, 'customer', customer.id, 'deactivated', `Cliente desactivado: ${customer.contact_name}`);

    res.json({
      success: true,
      message: 'Cliente eliminado exitosamente.',
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getAll, getById, create, update, remove };
