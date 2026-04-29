const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Media = sequelize.define('media', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  motor_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  work_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  uploaded_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  file_name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  original_name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  file_path: {
    type: DataTypes.STRING(500),
    allowNull: false,
  },
  file_type: {
    type: DataTypes.ENUM('image', 'video', 'document'),
    allowNull: false,
  },
  mime_type: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  file_size: {
    type: DataTypes.BIGINT,
    defaultValue: 0,
  },
  caption: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
}, {
  tableName: 'media',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
});

module.exports = Media;
