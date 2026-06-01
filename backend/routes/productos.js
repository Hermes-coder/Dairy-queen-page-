/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * RUTAS DE PRODUCTOS
 * ═══════════════════════════════════════════════════════════════════════════════
 */

const express = require('express');
const router = express.Router();
const productosController = require('../controllers/productosController');
const { verifyToken, verificarRol } = require('../middleware/auth');
const { validar, crearProductoSchema } = require('../middleware/validation');
const upload = require('../middleware/multer');

// Rutas públicas
router.get('/', productosController.obtenerProductos);
router.get('/populares', productosController.obtenerProductosPopulares);
router.get('/buscar/:termino', productosController.buscarProductos);
// Categorías
router.get('/categorias', productosController.obtenerCategorias);
router.get('/categorias/:id/productos', productosController.obtenerProductosPorCategoria);

router.get('/:id', productosController.obtenerProducto);

// Ingredientes
router.get('/lista/ingredientes', productosController.obtenerIngredientes);

// Rutas admin
router.post('/', 
  verifyToken, 
  verificarRol(['admin']), 
  validar(crearProductoSchema), 
  productosController.crearProducto
);

router.put('/:id',
  verifyToken,
  verificarRol(['admin']),
  productosController.actualizarProducto
);

router.patch('/:id/disponibilidad',
  verifyToken,
  verificarRol(['admin']),
  productosController.cambiarDisponibilidad
);

router.patch('/:id/precio',
  verifyToken,
  verificarRol(['admin']),
  productosController.cambiarPrecio
);

router.delete('/:id',
  verifyToken,
  verificarRol(['admin']),
  productosController.eliminarProducto
);

router.post('/:id/imagen',
  verifyToken,
  verificarRol(['admin']),
  upload.single('imagen'),
  productosController.subirImagen
);

module.exports = router;
