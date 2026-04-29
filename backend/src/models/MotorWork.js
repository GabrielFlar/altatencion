const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const MotorWork = sequelize.define('motor_works', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  motor_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  worker_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  title: {
    type: DataTypes.STRING(200),
    allowNull: false,
    validate: { notEmpty: true },
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  work_type: {
    type: DataTypes.ENUM('diagnostico', 'reparacion', 'reemplazo', 'ajuste', 'limpieza', 'otro'),
    defaultValue: 'reparacion',
  },
  cost: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00,
  },
  duration_hrs: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
  },
  work_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
}, {
  tableName: 'motor_works',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
});

module.exports = MotorWork;
