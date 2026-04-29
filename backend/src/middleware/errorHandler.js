/**
 * Global Error Handler Middleware
 * Catches unhandled errors and returns safe JSON responses.
 * Never leaks stack traces or internal details in production.
 */
const { config } = require('../config/environment');

function errorHandler(err, req, res, _next) {
  console.error('🔴 Error:', err.message);

  if (config.isDev) {
    console.error(err.stack);
  }

  // Sequelize validation errors
  if (err.name === 'SequelizeValidationError') {
    const messages = err.errors.map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: 'Error de validación en base de datos',
      errors: messages,
    });
  }

  // Sequelize unique constraint violation
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      success: false,
      message: 'El registro ya existe (dato duplicado).',
    });
  }

  // Sequelize foreign key constraint error
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({
      success: false,
      message: 'Referencia inválida: el registro relacionado no existe.',
    });
  }

  // Multer file upload errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      success: false,
      message: 'Archivo demasiado grande.',
    });
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.status(400).json({
      success: false,
      message: 'Campo de archivo inesperado.',
    });
  }

  // JWT errors (fallback)
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Token inválido o expirado.',
    });
  }

  // Default: Internal server error
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: config.isProd
      ? 'Error interno del servidor.'
      : err.message || 'Error interno del servidor.',
  });
}

module.exports = { errorHandler };
