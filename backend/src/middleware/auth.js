/**
 * Authentication Middleware
 * Verifies JWT access tokens from the Authorization header.
 * Security: Token is validated for signature, expiry, issuer, and audience.
 */
const { verifyAccessToken } = require('../utils/jwt');
const { User } = require('../models');

/**
 * Require authentication — attaches req.user on success
 */
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Acceso no autorizado. Token no proporcionado.',
      });
    }

    const token = authHeader.split(' ')[1];

    if (!token || token === 'null' || token === 'undefined') {
      return res.status(401).json({
        success: false,
        message: 'Token inválido.',
      });
    }

    const decoded = verifyAccessToken(token);

    // Verify user still exists and is active
    const user = await User.findByPk(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no encontrado.',
      });
    }

    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: 'Cuenta desactivada. Contacta al administrador.',
      });
    }

    // Attach user info to request (no password)
    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expirado. Renueva tu sesión.',
        code: 'TOKEN_EXPIRED',
      });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Token inválido.',
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Error de autenticación.',
    });
  }
}

module.exports = { authenticate };
