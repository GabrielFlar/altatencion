/**
 * AltaAtención — Backend Server
 * Express server with full security middleware stack.
 */
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const path = require('path');

const { validateEnvironment, config } = require('./config/environment');
const { sequelize } = require('./models');
const { errorHandler } = require('./middleware/errorHandler');

// Routes
const authRoutes = require('./routes/auth');
const customerRoutes = require('./routes/customers');
const motorRoutes = require('./routes/motors');
const workRoutes = require('./routes/works');
const mediaRoutes = require('./routes/media');
const orderRoutes = require('./routes/orders');
const inventoryRoutes = require('./routes/inventory');
const dashboardRoutes = require('./routes/dashboard');

// ── Validate environment ──────────────────────────────
validateEnvironment();

const app = express();

// ── Security Middleware ───────────────────────────────

// Helmet — HTTP security headers
app.use(helmet({
  contentSecurityPolicy: config.isProd ? undefined : false,
  crossOriginEmbedderPolicy: false,
}));

// CORS — explicit origin only
app.use(cors({
  origin: config.cors.origin,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400,
}));

// Global rate limiter
app.use(rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxGeneral,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Demasiadas solicitudes. Intenta más tarde.' },
}));

// Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: false, limit: '10mb' }));
app.use(cookieParser());

// Static files for uploads
app.use('/uploads', express.static(path.resolve(config.upload.dir)));

// ── Request logging (dev only) ────────────────────────
if (config.isDev) {
  app.use((req, _res, next) => {
    console.log(`${new Date().toISOString()} | ${req.method} ${req.url}`);
    next();
  });
}

// ── API Routes ────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/motors', motorRoutes);
app.use('/api/works', workRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'AltaAtención API activa', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Ruta no encontrada.' });
});

// Global error handler
app.use(errorHandler);

// ── Start Server ──────────────────────────────────────
async function startServer() {
  try {
    // Test DB connection
    await sequelize.authenticate();
    console.log('✅ Conexión a MySQL establecida correctamente.');

    // Sync models (alter in dev for safety)
    if (config.isDev) {
      await sequelize.sync({ alter: false });
      console.log('✅ Modelos sincronizados.');
    }

    app.listen(config.port, () => {
      console.log(`\n🚀 AltaAtención API corriendo en http://localhost:${config.port}`);
      console.log(`📋 Entorno: ${config.nodeEnv}`);
      console.log(`🔒 CORS: ${config.cors.origin}`);
      console.log(`💾 Base de datos: ${config.db.name}@${config.db.host}:${config.db.port}\n`);
    });
  } catch (error) {
    console.error('❌ Error al iniciar el servidor:', error.message);
    if (error.original) {
      console.error('   Detalle:', error.original.message);
    }
    process.exit(1);
  }
}

startServer();
