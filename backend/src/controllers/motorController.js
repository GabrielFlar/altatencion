/**
 * Motor Controller
 * CRUD and status management for motors (engine units).
 */
const { Op } = require('sequelize');
const { Motor, Customer, MotorWork, Media, RepairOrder, User } = require('../models');
const { logActivity } = require('../utils/activityLogger');

/**
 * GET /api/motors
 */
async function getAll(req, res, next) {
  try {
    const { page, limit, sort, order, search, status } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (status) where.status = status;
    if (search) {
      where[Op.or] = [
        { brand: { [Op.like]: `%${search}%` } },
        { model: { [Op.like]: `%${search}%` } },
        { serial_number: { [Op.like]: `%${search}%` } },
        { vehicle_brand: { [Op.like]: `%${search}%` } },
        { vehicle_plates: { [Op.like]: `%${search}%` } },
      ];
    }

    const { count, rows } = await Motor.findAndCountAll({
      where,
      include: [
        { model: Customer, as: 'customer', attributes: ['id', 'contact_name', 'company_name'] },
      ],
      order: [[sort, order.toUpperCase()]],
      limit,
      offset,
      distinct: true,
    });

    res.json({
      success: true,
      data: {
        motors: rows,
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
 * GET /api/motors/:id
 */
async function getById(req, res, next) {
  try {
    const motor = await Motor.findByPk(req.params.id, {
      include: [
        { model: Customer, as: 'customer' },
        {
          model: MotorWork,
          as: 'works',
          include: [{ model: User, as: 'worker', attributes: ['id', 'name'] }],
          order: [['work_date', 'DESC']],
        },
        {
          model: Media,
          as: 'media',
          attributes: ['id', 'file_name', 'original_name', 'file_type', 'caption', 'created_at'],
        },
        {
          model: RepairOrder,
          as: 'orders',
          attributes: ['id', 'order_number', 'status', 'estimated_cost', 'final_cost'],
        },
      ],
    });

    if (!motor) {
      return res.status(404).json({
        success: false,
        message: 'Motor no encontrado.',
      });
    }

    res.json({ success: true, data: { motor } });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/motors
 */
async function create(req, res, next) {
  try {
    // Verify customer exists
    const customer = await Customer.findByPk(req.body.customer_id);
    if (!customer || !customer.is_active) {
      return res.status(404).json({
        success: false,
        message: 'Cliente no encontrado.',
      });
    }

    const motor = await Motor.create(req.body);

    await logActivity(req.user.id, 'motor', motor.id, 'created', `Motor ${motor.brand} ${motor.model} registrado`);

    res.status(201).json({
      success: true,
      message: 'Motor registrado exitosamente.',
      data: { motor },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/motors/:id
 */
async function update(req, res, next) {
  try {
    const motor = await Motor.findByPk(req.params.id);

    if (!motor) {
      return res.status(404).json({
        success: false,
        message: 'Motor no encontrado.',
      });
    }

    const oldStatus = motor.status;
    await motor.update(req.body);

    // Track status changes
    if (req.body.status && req.body.status !== oldStatus) {
      await logActivity(
        req.user.id,
        'motor',
        motor.id,
        'status_changed',
        `Estado: ${oldStatus} → ${motor.status}`
      );

      // Auto-set timestamps
      if (motor.status === 'completado' && !motor.completed_at) {
        await motor.update({ completed_at: new Date() });
      }
      if (motor.status === 'entregado' && !motor.delivered_at) {
        await motor.update({ delivered_at: new Date() });
      }
    } else {
      await logActivity(req.user.id, 'motor', motor.id, 'updated', `Motor actualizado`);
    }

    res.json({
      success: true,
      message: 'Motor actualizado exitosamente.',
      data: { motor },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/motors/:id
 */
async function remove(req, res, next) {
  try {
    const motor = await Motor.findByPk(req.params.id);

    if (!motor) {
      return res.status(404).json({
        success: false,
        message: 'Motor no encontrado.',
      });
    }

    await logActivity(req.user.id, 'motor', motor.id, 'deleted', `Motor ${motor.brand} ${motor.model} eliminado`);
    await motor.destroy();

    res.json({
      success: true,
      message: 'Motor eliminado exitosamente.',
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getAll, getById, create, update, remove };
