/**
 * Role-Based Access Control Middleware
 * Restricts endpoint access to specific user roles.
 */

/**
 * Require one of the specified roles
 * @param  {...string} allowedRoles - 'admin', 'worker', 'client'
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'No autenticado.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'No tienes permisos para realizar esta acción.',
      });
    }

    next();
  };
}

/**
 * Require admin role
 */
const adminOnly = authorize('admin');

/**
 * Require admin or worker role
 */
const staffOnly = authorize('admin', 'worker');

module.exports = { authorize, adminOnly, staffOnly };
