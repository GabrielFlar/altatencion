/**
 * Joi Validation Schemas
 * All user input is validated before reaching controllers.
 */
const Joi = require('joi');

// ── Auth Schemas ──────────────────────────────────────

const loginSchema = Joi.object({
  email: Joi.string().email().max(255).required()
    .messages({ 'string.email': 'Formato de email inválido' }),
  password: Joi.string().min(8).max(128).required()
    .messages({ 'string.min': 'La contraseña debe tener al menos 8 caracteres' }),
});

const registerSchema = Joi.object({
  name: Joi.string().min(2).max(150).trim().required(),
  email: Joi.string().email().max(255).required(),
  password: Joi.string()
    .min(8)
    .max(128)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/)
    .required()
    .messages({
      'string.pattern.base': 'La contraseña debe contener mayúscula, minúscula, número y carácter especial',
    }),
  role: Joi.string().valid('admin', 'worker', 'client').default('client'),
});

// ── Customer Schemas ──────────────────────────────────

const customerSchema = Joi.object({
  contact_name: Joi.string().min(2).max(200).trim().required(),
  company_name: Joi.string().max(200).trim().allow('', null),
  phone: Joi.string().max(20).allow('', null),
  email: Joi.string().email().max(255).allow('', null),
  address: Joi.string().max(1000).allow('', null),
  rfc: Joi.string().max(20).allow('', null),
  notes: Joi.string().max(2000).allow('', null),
  user_id: Joi.number().integer().positive().allow(null),
});

const customerUpdateSchema = customerSchema.fork(
  ['contact_name'],
  (schema) => schema.optional()
);

// ── Motor Schemas ─────────────────────────────────────

const motorSchema = Joi.object({
  customer_id: Joi.number().integer().positive().required(),
  brand: Joi.string().max(100).trim().required(),
  model: Joi.string().max(100).trim().required(),
  serial_number: Joi.string().max(100).allow('', null),
  year: Joi.number().integer().min(1900).max(2100).allow(null),
  horsepower: Joi.string().max(50).allow('', null),
  vehicle_brand: Joi.string().max(100).allow('', null),
  vehicle_model: Joi.string().max(100).allow('', null),
  vehicle_plates: Joi.string().max(20).allow('', null),
  problem_desc: Joi.string().max(5000).allow('', null),
  status: Joi.string().valid(
    'diagnostico', 'en_proceso', 'esperando_piezas', 'completado', 'entregado', 'cancelado'
  ),
  notes: Joi.string().max(5000).allow('', null),
});

const motorUpdateSchema = motorSchema.fork(
  ['customer_id', 'brand', 'model'],
  (schema) => schema.optional()
);

// ── Motor Work Schemas ────────────────────────────────

const motorWorkSchema = Joi.object({
  motor_id: Joi.number().integer().positive().required(),
  worker_id: Joi.number().integer().positive().allow(null),
  title: Joi.string().max(200).trim().required(),
  description: Joi.string().max(5000).allow('', null),
  work_type: Joi.string().valid(
    'diagnostico', 'reparacion', 'reemplazo', 'ajuste', 'limpieza', 'otro'
  ),
  cost: Joi.number().min(0).max(9999999.99).default(0),
  duration_hrs: Joi.number().min(0).max(999.99).allow(null),
  work_date: Joi.date().iso().required(),
});

// ── Repair Order Schemas ──────────────────────────────

const repairOrderSchema = Joi.object({
  motor_id: Joi.number().integer().positive().required(),
  customer_id: Joi.number().integer().positive().required(),
  worker_id: Joi.number().integer().positive().allow(null),
  estimated_cost: Joi.number().min(0).max(9999999.99).allow(null),
  final_cost: Joi.number().min(0).max(9999999.99).allow(null),
  status: Joi.string().valid(
    'cotizacion', 'aprobada', 'en_proceso', 'completada', 'cancelada'
  ),
  notes: Joi.string().max(5000).allow('', null),
});

const repairOrderUpdateSchema = repairOrderSchema.fork(
  ['motor_id', 'customer_id'],
  (schema) => schema.optional()
);

// ── Inventory Schemas ─────────────────────────────────

const inventorySchema = Joi.object({
  sku: Joi.string().max(50).trim().required(),
  name: Joi.string().max(200).trim().required(),
  description: Joi.string().max(2000).allow('', null),
  category: Joi.string().max(100).allow('', null),
  quantity: Joi.number().integer().min(0).default(0),
  min_stock: Joi.number().integer().min(0).default(5),
  unit_cost: Joi.number().min(0).max(9999999.99).allow(null),
  unit_price: Joi.number().min(0).max(9999999.99).allow(null),
});

// ── Pagination / Query Schemas ────────────────────────

const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sort: Joi.string().max(50).default('created_at'),
  order: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').default('DESC'),
  search: Joi.string().max(200).allow('', null),
  status: Joi.string().max(50).allow('', null),
});

const idParamSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});

module.exports = {
  loginSchema,
  registerSchema,
  customerSchema,
  customerUpdateSchema,
  motorSchema,
  motorUpdateSchema,
  motorWorkSchema,
  repairOrderSchema,
  repairOrderUpdateSchema,
  inventorySchema,
  paginationSchema,
  idParamSchema,
};
