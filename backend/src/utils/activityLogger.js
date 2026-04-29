/**
 * Activity Logger Utility
 * Records every significant action for audit trail.
 */
const { ActivityLog } = require('../models');

/**
 * Log an activity
 * @param {number|null} userId - Who performed the action
 * @param {string} entityType - 'motor' | 'customer' | 'order' | 'media' | 'user'
 * @param {number} entityId - ID of the entity affected
 * @param {string} action - What happened (e.g. 'created', 'updated', 'deleted')
 * @param {string|null} details - Additional info
 */
async function logActivity(userId, entityType, entityId, action, details = null) {
  try {
    await ActivityLog.create({
      user_id: userId,
      entity_type: entityType,
      entity_id: entityId,
      action,
      details: typeof details === 'object' ? JSON.stringify(details) : details,
    });
  } catch (err) {
    // Never let logging failures crash the app
    console.error('⚠️  Error al registrar actividad:', err.message);
  }
}

module.exports = { logActivity };
