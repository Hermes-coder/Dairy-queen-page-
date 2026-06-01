/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * RUTAS DE PROMOCIONES
 * ═══════════════════════════════════════════════════════════════════════════════
 */

const express = require('express');
const router = express.Router();
const promocionesController = require('../controllers/promocionesController');
const { verifyToken, verificarRol } = require('../middleware/auth');
const { validar, crearPromocionSchema } = require('../middleware/validation');

// Rutas públicas
router.get('/', promocionesController.obtenerPromociones);
router.get('/admin', promocionesController.obtenerPromocionesAdmin);
router.get('/:id', promocionesController.obtenerPromocion);
router.get('/producto/:producto_id', promocionesController.obtenerPromocionesProducto);
router.post('/validar-codigo', promocionesController.validarCodigoPromocional);

// Rutas admin
router.post('/', 
  verifyToken, 
  verificarRol(['admin']), 
  validar(crearPromocionSchema), 
  promocionesController.crearPromocion
);

router.put('/:id', 
  verifyToken, 
  verificarRol(['admin']), 
  promocionesController.actualizarPromocion
);

router.delete('/:id',
  verifyToken,
  verificarRol(['admin']),
  promocionesController.eliminarPromocion
);

router.post('/:id/usar', 
  verifyToken, 
  promocionesController.usarPromocion
);

module.exports = router;
