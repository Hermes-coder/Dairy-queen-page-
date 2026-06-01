/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * CONTROLADOR DE PRODUCTOS
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * @description Manejo de productos, categorías e ingredientes
 * @file controllers/productosController.js
 * @version 1.0.0
 */

const db = require('../config/database');

const categoriasPredeterminadas = [
  ['Blizzards', 'Nuestros helados revueltos únicos', '🍦', 1],
  ['Hamburguesas', 'Deliciosas hamburguesas a la parrilla', '🍔', 2],
  ['Helados', 'Helados y postres fríos', '🍨', 3],
  ['Bebidas', 'Bebidas frías y calientes', '🥤', 4],
  ['Postres', 'Postres y dulces especiales', '🎂', 5],
  ['Combos', 'Paquetes especiales para compartir', '🛍️', 6]
];

async function asegurarCategoriasPredeterminadas() {
  await Promise.all(
    categoriasPredeterminadas.map(([nombre, descripcion, icono, orden]) =>
      db.query(
        'INSERT IGNORE INTO categorias (nombre, descripcion, icono, orden, activa) VALUES (?, ?, ?, ?, TRUE)',
        [nombre, descripcion, icono, orden]
      )
    )
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PRODUCTOS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Obtener todos los productos
 * @route GET /api/productos
 * @query {number} categoria_id - ID de categoría (opcional)
 * @query {boolean} disponible - Filtrar por disponibilidad (opcional)
 * @returns {array} Lista de productos
 */
async function obtenerProductos(req, res) {
  try {
    const { categoria_id, disponible } = req.query;

    let sql = 'SELECT * FROM productos WHERE 1=1';
    const params = [];

    if (categoria_id) {
      sql += ' AND categoria_id = ?';
      params.push(categoria_id);
    }

    if (disponible === 'true') {
      sql += ' AND disponible = TRUE';
    }

    sql += ' ORDER BY popular DESC, cantidad_vendidas DESC';

    const productos = await db.getAll(sql, params);

    return res.json({
      success: true,
      total: productos.length,
      data: productos
    });
  } catch (error) {
    console.error('Error al obtener productos:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener productos',
      error: error.message
    });
  }
}

/**
 * Obtener producto por ID con ingredientes
 * @route GET /api/productos/:id
 * @returns {object} Producto con detalles
 */
async function obtenerProducto(req, res) {
  try {
    const { id } = req.params;

    const producto = await db.getOne(
      'SELECT * FROM productos WHERE id = ?',
      [id]
    );

    if (!producto) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado',
        code: 'NOT_FOUND'
      });
    }

    // Obtener ingredientes
    const ingredientes = await db.getAll(
      `SELECT i.id, i.nombre, i.alergenos, pi.es_principal, pi.cantidad, pi.unidad
       FROM ingredientes i
       JOIN producto_ingredientes pi ON i.id = pi.ingrediente_id
       WHERE pi.producto_id = ?`,
      [id]
    );

    producto.ingredientes = ingredientes;

    return res.json({
      success: true,
      data: producto
    });
  } catch (error) {
    console.error('Error al obtener producto:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener producto',
      error: error.message
    });
  }
}

/**
 * Crear producto (solo admin)
 * @route POST /api/productos
 * @returns {object} Producto creado
 */
async function crearProducto(req, res) {
  try {
    const { nombre, descripcion, precio, categoria_id, calorias, tiempo_preparacion } = req.body;

    const result = await db.insert('productos', {
      nombre,
      descripcion,
      precio,
      categoria_id,
      calorias: calorias ?? null,
      tiempo_preparacion: tiempo_preparacion ?? null,
      disponible: true
    });

    const producto = await db.getOne(
      'SELECT * FROM productos WHERE id = ?',
      [result.insertId]
    );

    return res.status(201).json({
      success: true,
      message: 'Producto creado exitosamente',
      data: producto
    });
  } catch (error) {
    console.error('Error al crear producto:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al crear producto',
      error: error.message
    });
  }
}

/**
 * Obtener productos populares
 * @route GET /api/productos/populares
 * @returns {array} Productos más vendidos
 */
async function obtenerProductosPopulares(req, res) {
  try {
    const productos = await db.getAll(
      `SELECT * FROM productos 
       WHERE disponible = TRUE 
       ORDER BY cantidad_vendidas DESC, calificacion_promedio DESC 
       LIMIT 8`
    );

    return res.json({
      success: true,
      total: productos.length,
      data: productos
    });
  } catch (error) {
    console.error('Error al obtener productos populares:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener productos populares',
      error: error.message
    });
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// CATEGORÍAS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Obtener todas las categorías
 * @route GET /api/categorias
 * @returns {array} Lista de categorías
 */
async function obtenerCategorias(req, res) {
  try {
    let categorias = await db.getAll(
      'SELECT * FROM categorias WHERE activa = TRUE ORDER BY orden ASC'
    );

    if (categorias.length === 0) {
      const categoriasInactivas = await db.getAll(
        'SELECT * FROM categorias ORDER BY orden ASC'
      );

      if (categoriasInactivas.length > 0) {
        categorias = categoriasInactivas;
      } else {
        await asegurarCategoriasPredeterminadas();
        categorias = await db.getAll(
          'SELECT * FROM categorias ORDER BY orden ASC'
        );
      }
    }

    return res.json({
      success: true,
      total: categorias.length,
      data: categorias
    });
  } catch (error) {
    console.error('Error al obtener categorías:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener categorías',
      error: error.message
    });
  }
}

/**
 * Obtener productos por categoría
 * @route GET /api/categorias/:id/productos
 * @returns {array} Productos de la categoría
 */
async function obtenerProductosPorCategoria(req, res) {
  try {
    const { id } = req.params;

    const categoriaExiste = await db.getOne(
      'SELECT id FROM categorias WHERE id = ?',
      [id]
    );

    if (!categoriaExiste) {
      return res.status(404).json({
        success: false,
        message: 'Categoría no encontrada',
        code: 'NOT_FOUND'
      });
    }

    const productos = await db.getAll(
      'SELECT * FROM productos WHERE categoria_id = ? AND disponible = TRUE',
      [id]
    );

    return res.json({
      success: true,
      total: productos.length,
      data: productos
    });
  } catch (error) {
    console.error('Error al obtener productos por categoría:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener productos',
      error: error.message
    });
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// INGREDIENTES
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Obtener todos los ingredientes
 * @route GET /api/ingredientes
 * @returns {array} Lista de ingredientes
 */
async function obtenerIngredientes(req, res) {
  try {
    const ingredientes = await db.getAll(
      'SELECT * FROM ingredientes WHERE disponible = TRUE'
    );

    return res.json({
      success: true,
      total: ingredientes.length,
      data: ingredientes
    });
  } catch (error) {
    console.error('Error al obtener ingredientes:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener ingredientes',
      error: error.message
    });
  }
}

/**
 * Buscar productos
 * @route GET /api/productos/buscar/:termino
 * @returns {array} Productos encontrados
 */
async function buscarProductos(req, res) {
  try {
    const { termino } = req.params;

    const productos = await db.getAll(
      `SELECT * FROM productos 
       WHERE disponible = TRUE AND 
       (nombre LIKE ? OR descripcion LIKE ?)
       ORDER BY nombre ASC`,
      [`%${termino}%`, `%${termino}%`]
    );

    return res.json({
      success: true,
      total: productos.length,
      data: productos
    });
  } catch (error) {
    console.error('Error al buscar productos:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al buscar productos',
      error: error.message
    });
  }
}

/**
 * Actualizar producto (solo admin)
 * @route PUT /api/productos/:id
 * @param {number} id - ID del producto
 * @returns {object} Producto actualizado
 */
async function actualizarProducto(req, res) {
  try {
    const { id } = req.params;
    const { nombre, descripcion, precio, categoria_id, calorias, tiempo_preparacion, disponible, imagen_url } = req.body;

    const existe = await db.getOne(
      'SELECT id FROM productos WHERE id = ?',
      [id]
    );

    if (!existe) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado',
        code: 'NOT_FOUND'
      });
    }

    const updates = {};
    if (nombre !== undefined) updates.nombre = nombre;
    if (descripcion !== undefined) updates.descripcion = descripcion;
    if (precio !== undefined) updates.precio = parseFloat(precio);
    if (categoria_id !== undefined) updates.categoria_id = categoria_id;
    if (calorias !== undefined) updates.calorias = calorias;
    if (tiempo_preparacion !== undefined) updates.tiempo_preparacion = tiempo_preparacion;
    if (disponible !== undefined) updates.disponible = disponible ? 1 : 0;
    if (imagen_url !== undefined) updates.imagen_url = imagen_url;

    await db.update('productos', updates, { id });

    const producto = await db.getOne(
      'SELECT * FROM productos WHERE id = ?',
      [id]
    );

    return res.json({
      success: true,
      message: 'Producto actualizado exitosamente',
      data: producto
    });
  } catch (error) {
    console.error('Error al actualizar producto:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al actualizar producto',
      error: error.message
    });
  }
}

/**
 * Cambiar disponibilidad del producto
 * @route PATCH /api/productos/:id/disponibilidad
 * @param {number} id - ID del producto
 * @param {boolean} disponible - Disponibilidad
 * @returns {object} Producto actualizado
 */
async function cambiarDisponibilidad(req, res) {
  try {
    const { id } = req.params;
    const { disponible } = req.body;

    if (disponible === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Parámetro disponible requerido'
      });
    }

    const existe = await db.getOne(
      'SELECT id FROM productos WHERE id = ?',
      [id]
    );

    if (!existe) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado'
      });
    }

    await db.update('productos', 
      { disponible: disponible ? 1 : 0 },
      { id }
    );

    const producto = await db.getOne(
      'SELECT * FROM productos WHERE id = ?',
      [id]
    );

    return res.json({
      success: true,
      message: `Producto ${disponible ? 'activado' : 'desactivado'}`,
      data: producto
    });
  } catch (error) {
    console.error('Error al cambiar disponibilidad:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al cambiar disponibilidad',
      error: error.message
    });
  }
}

/**
 * Cambiar precio del producto
 * @route PATCH /api/productos/:id/precio
 * @param {number} id - ID del producto
 * @param {number} precio - Nuevo precio
 * @returns {object} Producto actualizado
 */
async function cambiarPrecio(req, res) {
  try {
    const { id } = req.params;
    const { precio } = req.body;

    if (!precio || isNaN(precio) || precio < 0) {
      return res.status(400).json({
        success: false,
        message: 'Precio inválido'
      });
    }

    const existe = await db.getOne(
      'SELECT id FROM productos WHERE id = ?',
      [id]
    );

    if (!existe) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado'
      });
    }

    await db.update('productos', 
      { precio: parseFloat(precio) },
      { id }
    );

    const producto = await db.getOne(
      'SELECT * FROM productos WHERE id = ?',
      [id]
    );

    return res.json({
      success: true,
      message: 'Precio actualizado',
      data: producto
    });
  } catch (error) {
    console.error('Error al cambiar precio:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al cambiar precio',
      error: error.message
    });
  }
}

/**
 * Eliminar producto (solo admin)
 * @route DELETE /api/productos/:id
 * @param {number} id - ID del producto
 * @returns {object} Resultado de eliminación
 */
async function eliminarProducto(req, res) {
  try {
    const { id } = req.params;

    const existe = await db.getOne(
      'SELECT id FROM productos WHERE id = ?',
      [id]
    );

    if (!existe) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado'
      });
    }

    // Usar soft delete: marcar como no disponible
    await db.update('productos',
      { disponible: 0 },
      { id }
    );

    return res.json({
      success: true,
      message: 'Producto eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar producto:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al eliminar producto',
      error: error.message
    });
  }
}

/**
 * Subir imagen de producto
 * @route POST /api/v1/productos/:id/imagen
 * @param {number} id - ID del producto
 * @param {file} image - Archivo de imagen
 * @returns {object} URL de la imagen subida
 */
async function subirImagen(req, res) {
  try {
    const { id } = req.params;

    // Verificar que exista el producto
    const existe = await db.getOne(
      'SELECT id FROM productos WHERE id = ?',
      [id]
    );

    if (!existe) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado'
      });
    }

    // Verificar que haya archivo
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No se envió archivo de imagen'
      });
    }

    // Generar URL de la imagen
    const imageUrl = `/uploads/${req.file.filename}`;

    // Actualizar producto con nueva imagen
    await db.update('productos',
      { imagen_url: imageUrl },
      { id }
    );

    return res.json({
      success: true,
      message: 'Imagen subida exitosamente',
      data: {
        imagen_url: imageUrl,
        filename: req.file.filename
      }
    });
  } catch (error) {
    console.error('Error al subir imagen:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al subir imagen',
      error: error.message
    });
  }
}

module.exports = {
  obtenerProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  cambiarDisponibilidad,
  cambiarPrecio,
  eliminarProducto,
  obtenerProductosPopulares,
  obtenerCategorias,
  obtenerProductosPorCategoria,
  obtenerIngredientes,
  buscarProductos,
  subirImagen
};
