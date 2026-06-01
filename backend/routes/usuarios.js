/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * RUTAS DE USUARIOS
 * ═══════════════════════════════════════════════════════════════════════════════
 */

const express = require('express');
const router = express.Router();
const usuariosController = require('../controllers/usuariosController');
const { verifyToken, verificarRol } = require('../middleware/auth');
const { validar, registroSchema, loginSchema } = require('../middleware/validation');

// Rutas públicas
router.post('/registro', validar(registroSchema), usuariosController.registro);
router.post('/login', validar(loginSchema), usuariosController.login);

// Rutas protegidas (requieren autenticación)
router.get('/perfil', verifyToken, usuariosController.obtenerPerfil);
router.put('/perfil', verifyToken, usuariosController.actualizarPerfil);
router.get('/historial-compras', verifyToken, usuariosController.obtenerHistorialCompras);

// Rutas admin
router.get('/', verifyToken, verificarRol(['admin']), usuariosController.obtenerUsuarios);

module.exports = router;
