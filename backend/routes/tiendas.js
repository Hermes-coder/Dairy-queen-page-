/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * RUTAS DE TIENDAS
 * ═══════════════════════════════════════════════════════════════════════════════
 */

const express = require('express');
const router = express.Router();
const tiendasController = require('../controllers/tiendasController');
const { verifyToken, verificarRol } = require('../middleware/auth');
const { validar, crearTiendaSchema } = require('../middleware/validation');

// Rutas públicas
router.get('/', tiendasController.obtenerTiendas);
router.get('/cercanas', tiendasController.obtenerTiendasCercanas);
router.get('/buscar/ciudad/:ciudad', tiendasController.buscarTiendasPorCiudad);
router.get('/:id', tiendasController.obtenerTienda);
router.get('/:id/estadisticas', tiendasController.obtenerEstadisticasTienda);

// Rutas admin
router.post('/', 
  verifyToken, 
  verificarRol(['admin']), 
  validar(crearTiendaSchema), 
  tiendasController.crearTienda
);

router.put('/:id', 
  verifyToken, 
  verificarRol(['admin']), 
  tiendasController.actualizarTienda
);

module.exports = router;
