/**
 * Auth Controller
 * Handles login, register, logout, refresh token, and password management.
 * Security: bcrypt hashing, httpOnly cookies, token rotation, rate-limited.
 */
const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const { User, RefreshToken } = require('../models');
const { config } = require('../config/environment');
const {
  generateAccessToken,
  generateRefreshToken,
  getRefreshTokenExpiry,
} = require('../utils/jwt');
const { logActivity } = require('../utils/activityLogger');

/**
 * POST /api/auth/login
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    // Use scope to include password field
    const user = await User.scope('withPassword').findOne({
      where: { email: email.toLowerCase().trim() },
    });

    if (!user) {
      // Timing-safe: always hash even when user doesn't exist
      await bcrypt.hash('dummy-password', config.bcrypt.rounds);
      return res.status(401).json({
        success: false,
        message: 'Credenciales incorrectas.',
      });
    }

    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: 'Cuenta desactivada. Contacta al administrador.',
      });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales incorrectas.',
      });
    }

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshTokenValue = generateRefreshToken();
    const refreshExpiry = getRefreshTokenExpiry();

    // Store refresh token in DB
    await RefreshToken.create({
      user_id: user.id,
      token: refreshTokenValue,
      expires_at: refreshExpiry,
    });

    // Clean up old expired tokens for this user
    await RefreshToken.destroy({
      where: {
        user_id: user.id,
        expires_at: { [Op.lt]: new Date() },
      },
    });

    // Set refresh token in httpOnly cookie (anti-XSS)
    res.cookie('refreshToken', refreshTokenValue, {
      httpOnly: true,
      secure: config.isProd,
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: '/api/auth',
    });

    await logActivity(user.id, 'user', user.id, 'login', 'Inicio de sesión exitoso');

    res.json({
      success: true,
      message: 'Inicio de sesión exitoso.',
      data: {
        accessToken,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/register
 */
async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.body;

    // Check if email already exists
    const existing = await User.findOne({
      where: { email: email.toLowerCase().trim() },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'El email ya está registrado.',
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, config.bcrypt.rounds);

    const user = await User.scope('withPassword').create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: role || 'client',
    });

    await logActivity(user.id, 'user', user.id, 'register', `Registro de usuario: ${user.role}`);

    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente.',
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/refresh
 * Rotates the refresh token (invalidates old one, issues new one)
 */
async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.cookies;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token no proporcionado.',
      });
    }

    // Find token in DB
    const storedToken = await RefreshToken.findOne({
      where: { token: refreshToken },
      include: [{ model: User, as: 'user' }],
    });

    if (!storedToken) {
      // Possible token theft — clear cookie
      res.clearCookie('refreshToken', { path: '/api/auth' });
      return res.status(401).json({
        success: false,
        message: 'Refresh token inválido.',
      });
    }

    // Check expiry
    if (new Date() > storedToken.expires_at) {
      await storedToken.destroy();
      res.clearCookie('refreshToken', { path: '/api/auth' });
      return res.status(401).json({
        success: false,
        message: 'Refresh token expirado. Inicia sesión de nuevo.',
      });
    }

    // Check user is still active
    if (!storedToken.user || !storedToken.user.is_active) {
      await storedToken.destroy();
      res.clearCookie('refreshToken', { path: '/api/auth' });
      return res.status(403).json({
        success: false,
        message: 'Cuenta desactivada.',
      });
    }

    // Rotate: delete old, create new (prevents replay)
    await storedToken.destroy();

    const newAccessToken = generateAccessToken(storedToken.user);
    const newRefreshTokenValue = generateRefreshToken();
    const refreshExpiry = getRefreshTokenExpiry();

    await RefreshToken.create({
      user_id: storedToken.user.id,
      token: newRefreshTokenValue,
      expires_at: refreshExpiry,
    });

    res.cookie('refreshToken', newRefreshTokenValue, {
      httpOnly: true,
      secure: config.isProd,
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/api/auth',
    });

    res.json({
      success: true,
      data: { accessToken: newAccessToken },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/logout
 * Revokes refresh token and clears cookie
 */
async function logout(req, res, next) {
  try {
    const { refreshToken } = req.cookies;

    if (refreshToken) {
      await RefreshToken.destroy({ where: { token: refreshToken } });
    }

    res.clearCookie('refreshToken', { path: '/api/auth' });

    if (req.user) {
      await logActivity(req.user.id, 'user', req.user.id, 'logout', 'Cierre de sesión');
    }

    res.json({
      success: true,
      message: 'Sesión cerrada exitosamente.',
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/auth/me
 * Returns current user profile
 */
async function getMe(req, res, next) {
  try {
    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado.',
      });
    }

    res.json({
      success: true,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { login, register, refresh, logout, getMe };
