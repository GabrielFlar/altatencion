/**
 * Motor Work Controller
 * CRUD for work items performed on motors.
 */
const { MotorWork, Motor, User } = require('../models');
const { logActivity } = require('../utils/activityLogger');

/**
 * GET /api/works (all works for a motor)
 */
async function getByMotor(req, res, next) {
  try {
    const { motorId } = req.params;

    const motor = await Motor.findByPk(motorId);
    if (!motor) {
      return res.status(404).json({ success: false, message: 'Motor no encontrado.' });
    }

    const works = await MotorWork.findAll({
      where: { motor_id: motorId },
      include: [{ model: User, as: 'worker', attributes: ['id', 'name'] }],
      order: [['work_date', 'DESC']],
    });

    res.json({ success: true, data: { works } });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/works/:id
 */
async function getById(req, res, next) {
  try {
    const work = await MotorWork.findByPk(req.params.id, {
      include: [
        { model: Motor, as: 'motor', attributes: ['id', 'brand', 'model'] },
        { model: User, as: 'worker', attributes: ['id', 'name'] },
      ],
    });

    if (!work) {
      return res.status(404).json({ success: false, message: 'Trabajo no encontrado.' });
    }

    res.json({ success: true, data: { work } });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/works
 */
async function create(req, res, next) {
  try {
    const motor = await Motor.findByPk(req.body.motor_id);
    if (!motor) {
      return res.status(404).json({ success: false, message: 'Motor no encontrado.' });
    }

    // Default worker to current user if not specified
    if (!req.body.worker_id) {
      req.body.worker_id = req.user.id;
    }

    const work = await MotorWork.create(req.body);

    await logActivity(req.user.id, 'motor', motor.id, 'work_added', `Trabajo: ${work.title}`);

    res.status(201).json({
      success: true,
      message: 'Trabajo registrado exitosamente.',
      data: { work },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/works/:id
 */
async function update(req, res, next) {
  try {
    const work = await MotorWork.findByPk(req.params.id);
    if (!work) {
      return res.status(404).json({ success: false, message: 'Trabajo no encontrado.' });
    }

    await work.update(req.body);

    await logActivity(req.user.id, 'motor', work.motor_id, 'work_updated', `Trabajo actualizado: ${work.title}`);

    res.json({
      success: true,
      message: 'Trabajo actualizado exitosamente.',
      data: { work },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/works/:id
 */
async function remove(req, res, next) {
  try {
    const work = await MotorWork.findByPk(req.params.id);
    if (!work) {
      return res.status(404).json({ success: false, message: 'Trabajo no encontrado.' });
    }

    await logActivity(req.user.id, 'motor', work.motor_id, 'work_deleted', `Trabajo eliminado: ${work.title}`);
    await work.destroy();

    res.json({ success: true, message: 'Trabajo eliminado exitosamente.' });
  } catch (error) {
    next(error);
  }
}

module.exports = { getByMotor, getById, create, update, remove };
