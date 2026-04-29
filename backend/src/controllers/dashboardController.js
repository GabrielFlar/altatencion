const { Op, fn, col, literal } = require('sequelize');
const { Motor, Customer, RepairOrder, MotorWork, User, ActivityLog } = require('../models');

async function getMetrics(req, res, next) {
  try {
    const totalCustomers = await Customer.count({ where: { is_active: true } });
    const totalMotors = await Motor.count();
    const activeMotors = await Motor.count({ where: { status: { [Op.notIn]: ['completado', 'entregado', 'cancelado'] } } });
    const completedMotors = await Motor.count({ where: { status: 'completado' } });

    const totalOrders = await RepairOrder.count();
    const activeOrders = await RepairOrder.count({ where: { status: { [Op.notIn]: ['completada', 'cancelada'] } } });

    const revenueResult = await MotorWork.findAll({ attributes: [[fn('SUM', col('cost')), 'totalRevenue']], raw: true });
    const totalRevenue = parseFloat(revenueResult[0]?.totalRevenue || 0);

    const recentActivity = await ActivityLog.findAll({
      include: [{ model: User, as: 'user', attributes: ['id', 'name'] }],
      order: [['created_at', 'DESC']], limit: 20,
    });

    const motorsByStatus = await Motor.findAll({ attributes: ['status', [fn('COUNT', col('id')), 'count']], group: ['status'], raw: true });

    res.json({
      success: true,
      data: {
        metrics: { totalCustomers, totalMotors, activeMotors, completedMotors, totalOrders, activeOrders, totalRevenue },
        motorsByStatus,
        recentActivity,
      },
    });
  } catch (error) { next(error); }
}

module.exports = { getMetrics };
