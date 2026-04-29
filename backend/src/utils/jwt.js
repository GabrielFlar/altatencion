/**
 * JWT Utilities — Token generation and verification
 * Security: Short-lived access tokens (15min), long-lived refresh tokens (7d)
 */
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { config } = require('../config/environment');

/**
 * Generate an access token (short-lived)
 */
function generateAccessToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    config.jwt.secret,
    {
      expiresIn: config.jwt.expiresIn,
      issuer: 'altatencion-api',
      audience: 'altatencion-client',
    }
  );
}

/**
 * Generate an opaque refresh token
 */
function generateRefreshToken() {
  return crypto.randomBytes(64).toString('hex');
}

/**
 * Verify an access token
 */
function verifyAccessToken(token) {
  return jwt.verify(token, config.jwt.secret, {
    issuer: 'altatencion-api',
    audience: 'altatencion-client',
  });
}

/**
 * Calculate refresh token expiry date
 */
function getRefreshTokenExpiry() {
  const match = config.jwt.refreshExpiresIn.match(/^(\d+)([dhms])$/);
  if (!match) {
    return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // Default 7 days
  }
  const value = parseInt(match[1], 10);
  const unit = match[2];
  const multipliers = { d: 86400000, h: 3600000, m: 60000, s: 1000 };
  return new Date(Date.now() + value * (multipliers[unit] || 86400000));
}

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  getRefreshTokenExpiry,
};
