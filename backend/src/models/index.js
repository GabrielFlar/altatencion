/**
 * Model associations and central index
 */
const sequelize = require('../config/database');
const User = require('./User');
const Customer = require('./Customer');
const Motor = require('./Motor');
const MotorWork = require('./MotorWork');
const Media = require('./Media');
const RepairOrder = require('./RepairOrder');
const ActivityLog = require('./ActivityLog');
const Inventory = require('./Inventory');
const WorkPart = require('./WorkPart');
const RefreshToken = require('./RefreshToken');

// ── Associations ──────────────────────────────────────

// User ↔ Customer (optional link)
User.hasOne(Customer, { foreignKey: 'user_id', as: 'customerProfile' });
Customer.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Customer ↔ Motors
Customer.hasMany(Motor, { foreignKey: 'customer_id', as: 'motors' });
Motor.belongsTo(Customer, { foreignKey: 'customer_id', as: 'customer' });

// Motor ↔ MotorWorks
Motor.hasMany(MotorWork, { foreignKey: 'motor_id', as: 'works' });
MotorWork.belongsTo(Motor, { foreignKey: 'motor_id', as: 'motor' });

// MotorWork ↔ Worker (User)
User.hasMany(MotorWork, { foreignKey: 'worker_id', as: 'assignedWorks' });
MotorWork.belongsTo(User, { foreignKey: 'worker_id', as: 'worker' });

// Motor ↔ Media
Motor.hasMany(Media, { foreignKey: 'motor_id', as: 'media' });
Media.belongsTo(Motor, { foreignKey: 'motor_id', as: 'motor' });

// MotorWork ↔ Media (optional link)
MotorWork.hasMany(Media, { foreignKey: 'work_id', as: 'media' });
Media.belongsTo(MotorWork, { foreignKey: 'work_id', as: 'work' });

// Media ↔ Uploader (User)
User.hasMany(Media, { foreignKey: 'uploaded_by', as: 'uploads' });
Media.belongsTo(User, { foreignKey: 'uploaded_by', as: 'uploader' });

// RepairOrder associations
Motor.hasMany(RepairOrder, { foreignKey: 'motor_id', as: 'orders' });
RepairOrder.belongsTo(Motor, { foreignKey: 'motor_id', as: 'motor' });

Customer.hasMany(RepairOrder, { foreignKey: 'customer_id', as: 'orders' });
RepairOrder.belongsTo(Customer, { foreignKey: 'customer_id', as: 'customer' });

User.hasMany(RepairOrder, { foreignKey: 'worker_id', as: 'repairOrders' });
RepairOrder.belongsTo(User, { foreignKey: 'worker_id', as: 'worker' });

// ActivityLog ↔ User
User.hasMany(ActivityLog, { foreignKey: 'user_id', as: 'activities' });
ActivityLog.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// MotorWork ↔ WorkParts ↔ Inventory
MotorWork.hasMany(WorkPart, { foreignKey: 'work_id', as: 'parts' });
WorkPart.belongsTo(MotorWork, { foreignKey: 'work_id', as: 'work' });

Inventory.hasMany(WorkPart, { foreignKey: 'inventory_id', as: 'usages' });
WorkPart.belongsTo(Inventory, { foreignKey: 'inventory_id', as: 'item' });

// RefreshToken ↔ User
User.hasMany(RefreshToken, { foreignKey: 'user_id', as: 'refreshTokens' });
RefreshToken.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = {
  sequelize,
  User,
  Customer,
  Motor,
  MotorWork,
  Media,
  RepairOrder,
  ActivityLog,
  Inventory,
  WorkPart,
  RefreshToken,
};
