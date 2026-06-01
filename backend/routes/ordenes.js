/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * RUTAS DE ÓRDENES Y CARRITO
 * ═══════════════════════════════════════════════════════════════════════════════
 */

const express = require('express');
const router = express.Router();
const ordenesController = require('../controllers/ordenesController');
const { verifyToken } = require('../middleware/auth');

// ═════════════════════════════════════════════════════════════════════
// CARRITO
// ═════════════════════════════════════════════════════════════════════

// Rutas protegidas
router.get('/carrito', verifyToken, ordenesController.obtenerCarrito);
router.post('/carrito', verifyToken, ordenesController.agregarAlCarrito);
router.delete('/carrito/:carritoItemId', verifyToken, ordenesController.eliminarDelCarrito);
router.delete('/carrito', verifyToken, ordenesController.limpiarCarrito);

// ═════════════════════════════════════════════════════════════════════
// ÓRDENES
// ═════════════════════════════════════════════════════════════════════

// Rutas protegidas
router.post('/', verifyToken, ordenesController.crearOrden);
router.get('/', verifyToken, ordenesController.obtenerOrdenes);
router.get('/:ordenId', verifyToken, ordenesController.obtenerOrden);
router.delete('/:ordenId', verifyToken, ordenesController.cancelarOrden);

module.exports = router;
