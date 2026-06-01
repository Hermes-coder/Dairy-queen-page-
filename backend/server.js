/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * DAIRY QUEEN API - SERVIDOR PRINCIPAL
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * @description Servidor REST API para Dairy Queen con Node.js + Express
 * @file server.js
 * @version 1.0.0
 * 
 * Comandos:
 * - npm install (para instalar dependencias)
 * - npm start (para ejecutar servidor)
 * - npm run dev (para modo desarrollo con nodemon)
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

// Importar rutas
const usuariosRoutes = require('./routes/usuarios');
const productosRoutes = require('./routes/productos');
const ordenesRoutes = require('./routes/ordenes');
const tiendasRoutes = require('./routes/tiendas');
const promocionesRoutes = require('./routes/promociones');

// Crear aplicación Express
const app = express();
const PORT = process.env.PORT || 3000;

// ═══════════════════════════════════════════════════════════════════════════════
// MIDDLEWARE GLOBAL
// ═══════════════════════════════════════════════════════════════════════════════

// CORS
app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') || '*',
  credentials: true
}));

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Middleware de logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Servir archivos estáticos (imágenes subidas)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ═══════════════════════════════════════════════════════════════════════════════
// RUTAS API
// ═══════════════════════════════════════════════════════════════════════════════

// Health check
app.get('/health', (req, res) => {
  res.json({ success: true, message: 'Servidor activo' });
});

// API v1
const apiV1 = '/api/v1';

app.use(`${apiV1}/usuarios`, usuariosRoutes);
app.use(`${apiV1}/productos`, productosRoutes);
app.use(`${apiV1}/ordenes`, ordenesRoutes);
app.use(`${apiV1}/tiendas`, tiendasRoutes);
app.use(`${apiV1}/promociones`, promocionesRoutes);

// ═══════════════════════════════════════════════════════════════════════════════
// MANEJO DE RUTAS NO ENCONTRADAS
// ═══════════════════════════════════════════════════════════════════════════════

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Ruta no encontrada',
    code: 'NOT_FOUND',
    ruta: req.path,
    metodo: req.method
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// MANEJO GLOBAL DE ERRORES
// ═══════════════════════════════════════════════════════════════════════════════

app.use((err, req, res, next) => {
  console.error('❌ Error del servidor:', err);

  return res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Error interno del servidor',
    code: err.code || 'INTERNAL_ERROR'
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// INICIAR SERVIDOR
// ═══════════════════════════════════════════════════════════════════════════════

app.listen(PORT, () => {
  console.log('');
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║         🍦 DAIRY QUEEN API - SERVIDOR INICIADO 🍦        ║');
  console.log('╠═══════════════════════════════════════════════════════════╣');
  console.log(`║ 🚀 Servidor ejecutándose en: http://localhost:${PORT}      ║`);
  console.log(`║ 📍 Ambiente: ${process.env.NODE_ENV || 'development'}                      ║`);
  console.log(`║ 🗄️  Base de datos: ${process.env.DB_DATABASE}               ║`);
  console.log(`║ 🌐 CORS habilitado para: ${process.env.CORS_ORIGIN || 'todos'} ║`);
  console.log('╠═══════════════════════════════════════════════════════════╣');
  console.log('║ ENDPOINTS DISPONIBLES:                                    ║');
  console.log('║ ✓ POST   /api/v1/usuarios/registro                        ║');
  console.log('║ ✓ POST   /api/v1/usuarios/login                           ║');
  console.log('║ ✓ GET    /api/v1/usuarios/perfil                          ║');
  console.log('║ ✓ GET    /api/v1/productos                                ║');
  console.log('║ ✓ GET    /api/v1/categorias                               ║');
  console.log('║ ✓ GET    /api/v1/tiendas                                  ║');
  console.log('║ ✓ GET    /api/v1/promociones                              ║');
  console.log('║ ✓ GET    /api/v1/ordenes                                  ║');
  console.log('║ ✓ POST   /api/v1/ordenes                                  ║');
  console.log('║                                                           ║');
  console.log('║ 📚 Documentación: /api-docs (próximamente)               ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log('');
});

module.exports = app;
