const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Motor = sequelize.define('motors', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  customer_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  brand: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: { notEmpty: true },
  },
  model: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: { notEmpty: true },
  },
  serial_number: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 1900,
      max: 2100,
    },
  },
  horsepower: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  vehicle_brand: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  vehicle_model: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  vehicle_plates: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  problem_desc: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('diagnostico', 'en_proceso', 'esperando_piezas', 'completado', 'entregado', 'cancelado'),
    defaultValue: 'diagnostico',
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  received_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  completed_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  delivered_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
}, {
  tableName: 'motors',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = Motor;
