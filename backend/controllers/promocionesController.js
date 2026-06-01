/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * CONTROLADOR DE PROMOCIONES
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * @description Manejo de promociones, códigos y descuentos
 * @file controllers/promocionesController.js
 * @version 1.0.0
 */

const db = require('../config/database');

/**
 * Obtener todas las promociones activas
 * @route GET /api/promociones
 * @query {number} tienda_id - Filtrar por tienda (opcional)
 * @returns {array} Lista de promociones
 */
async function obtenerPromociones(req, res) {
  try {
    const { tienda_id } = req.query;

    let sql = `SELECT * FROM promociones 
               WHERE activa = TRUE 
               AND CURDATE() BETWEEN fecha_inicio AND fecha_fin`;
    const params = [];

    if (tienda_id) {
      sql += ` AND (tienda_id = ? OR tienda_id IS NULL)`;
      params.push(tienda_id);
    }

    sql += ` ORDER BY fecha_inicio DESC`;

    const promociones = await db.getAll(sql, params);

    return res.json({
      success: true,
      total: promociones.length,
      data: promociones
    });
  } catch (error) {
    console.error('Error al obtener promociones:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener promociones',
      error: error.message
    });
  }
}

/**
 * Obtener todas las promociones para el panel de administración
 * @route GET /api/promociones/admin
 * @returns {array} Lista completa de promociones
 */
async function obtenerPromocionesAdmin(req, res) {
  try {
    const promociones = await db.getAll(
      'SELECT * FROM promociones ORDER BY fecha_inicio DESC, id DESC'
    );

    return res.json({
      success: true,
      total: promociones.length,
      data: promociones
    });
  } catch (error) {
    console.error('Error al obtener promociones de administración:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener promociones',
      error: error.message
    });
  }
}

/**
 * Obtener promoción por ID
 * @route GET /api/promociones/:id
 * @returns {object} Detalle de promoción
 */
async function obtenerPromocion(req, res) {
  try {
    const { id } = req.params;

    const promocion = await db.getOne(
      'SELECT * FROM promociones WHERE id = ? AND activa = TRUE',
      [id]
    );

    if (!promocion) {
      return res.status(404).json({
        success: false,
        message: 'Promoción no encontrada',
        code: 'NOT_FOUND'
      });
    }

    return res.json({
      success: true,
      data: promocion
    });
  } catch (error) {
    console.error('Error al obtener promoción:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener promoción',
      error: error.message
    });
  }
}

/**
 * Validar código promocional
 * @route POST /api/promociones/validar-codigo
 * @param {string} codigo - Código promocional
 * @param {number} monto_orden - Monto de la orden para validar minimo
 * @returns {object} Información de la promoción
 */
async function validarCodigoPromocional(req, res) {
  try {
    const { codigo, monto_orden } = req.body;

    const promocion = await db.getOne(
      `SELECT * FROM promociones 
       WHERE codigo_promocional = ? 
       AND activa = TRUE 
       AND CURDATE() BETWEEN fecha_inicio AND fecha_fin`,
      [codigo]
    );

    if (!promocion) {
      return res.status(404).json({
        success: false,
        message: 'Código promocional inválido o expirado',
        code: 'INVALID_CODE'
      });
    }

    // Verificar monto mínimo
    if (monto_orden < promocion.min_compra) {
      return res.status(400).json({
        success: false,
        message: `Compra mínima requerida: $${promocion.min_compra}`,
        code: 'MIN_AMOUNT_NOT_MET'
      });
    }

    // Verificar límite de uso
    if (promocion.cantidad_usos_maxima && 
        promocion.cantidad_usos_actual >= promocion.cantidad_usos_maxima) {
      return res.status(400).json({
        success: false,
        message: 'Código promocional agotado',
        code: 'CODE_LIMIT_EXCEEDED'
      });
    }

    // Calcular descuento
    let descuento = 0;
    switch (promocion.tipo) {
      case 'porcentaje':
        descuento = (monto_orden * promocion.valor) / 100;
        break;
      case 'cantidad_fija':
        descuento = promocion.valor;
        break;
      case 'envio_gratis':
        descuento = 50; // Costo de envío
        break;
      case '2x1':
        descuento = monto_orden * 0.5;
        break;
    }

    return res.json({
      success: true,
      message: 'Código válido',
      data: {
        promocion_id: promocion.id,
        tipo: promocion.tipo,
        descuento: Math.min(descuento, monto_orden),
        valor_original: promocion.valor,
        descripcion: promocion.descripcion
      }
    });
  } catch (error) {
    console.error('Error al validar código:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al validar código',
      error: error.message
    });
  }
}

/**
 * Obtener promociones vigentes para un producto
 * @route GET /api/promociones/producto/:producto_id
 * @returns {array} Promociones aplicables
 */
async function obtenerPromocionesProducto(req, res) {
  try {
    const { producto_id } = req.params;

    // Obtener producto
    const producto = await db.getOne(
      'SELECT categoria_id FROM productos WHERE id = ?',
      [producto_id]
    );

    if (!producto) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado',
        code: 'NOT_FOUND'
      });
    }

    // Obtener promociones vigentes
    const promociones = await db.getAll(
      `SELECT * FROM promociones 
       WHERE activa = TRUE 
       AND CURDATE() BETWEEN fecha_inicio AND fecha_fin
       AND (producto_id = ? OR categoria_id = ? OR (producto_id IS NULL AND categoria_id IS NULL))
       ORDER BY valor DESC`,
      [producto_id, producto.categoria_id]
    );

    return res.json({
      success: true,
      total: promociones.length,
      data: promociones
    });
  } catch (error) {
    console.error('Error al obtener promociones del producto:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener promociones',
      error: error.message
    });
  }
}

/**
 * Crear promoción (solo admin)
 * @route POST /api/promociones
 * @returns {object} Promoción creada
 */
async function crearPromocion(req, res) {
  try {
    const { titulo, descripcion, tipo, valor, producto_id, categoria_id, tienda_id, fecha_inicio, fecha_fin, codigo_promocional, min_compra } = req.body;

    const result = await db.insert('promociones', {
      titulo,
      descripcion,
      tipo,
      valor: valor ?? null,
      producto_id: producto_id ?? null,
      categoria_id: categoria_id ?? null,
      tienda_id: tienda_id ?? null,
      fecha_inicio,
      fecha_fin,
      codigo_promocional: codigo_promocional ?? null,
      min_compra: min_compra || 0,
      activa: true
    });

    const promocion = await db.getOne(
      'SELECT * FROM promociones WHERE id = ?',
      [result.insertId]
    );

    return res.status(201).json({
      success: true,
      message: 'Promoción creada exitosamente',
      data: promocion
    });
  } catch (error) {
    console.error('Error al crear promoción:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al crear promoción',
      error: error.message
    });
  }
}

/**
 * Actualizar promoción (solo admin)
 * @route PUT /api/promociones/:id
 * @returns {object} Promoción actualizada
 */
async function actualizarPromocion(req, res) {
  try {
    const { id } = req.params;
    const datosActualizar = req.body;

    // Verificar que la promoción existe
    const promocionExiste = await db.getOne(
      'SELECT id FROM promociones WHERE id = ?',
      [id]
    );

    if (!promocionExiste) {
      return res.status(404).json({
        success: false,
        message: 'Promoción no encontrada',
        code: 'NOT_FOUND'
      });
    }

    await db.update('promociones', datosActualizar, { id });

    const promocionActualizada = await db.getOne(
      'SELECT * FROM promociones WHERE id = ?',
      [id]
    );

    return res.json({
      success: true,
      message: 'Promoción actualizada exitosamente',
      data: promocionActualizada
    });
  } catch (error) {
    console.error('Error al actualizar promoción:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al actualizar promoción',
      error: error.message
    });
  }
}

/**
 * Incrementar contador de uso de promoción
 * @route POST /api/promociones/:id/usar
 * @returns {object} Confirmación
 */
async function usarPromocion(req, res) {
  try {
    const { id } = req.params;

    await db.query(
      'UPDATE promociones SET cantidad_usos_actual = cantidad_usos_actual + 1 WHERE id = ?',
      [id]
    );

    return res.json({
      success: true,
      message: 'Promoción utilizada'
    });
  } catch (error) {
    console.error('Error al usar promoción:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al usar promoción',
      error: error.message
    });
  }
}

/**
 * Eliminar promoción (solo admin)
 * @route DELETE /api/promociones/:id
 * @param {number} id - ID de la promoción
 * @returns {object} Resultado de eliminación
 */
async function eliminarPromocion(req, res) {
  try {
    const { id } = req.params;

    const existe = await db.getOne(
      'SELECT id FROM promociones WHERE id = ?',
      [id]
    );

    if (!existe) {
      return res.status(404).json({
        success: false,
        message: 'Promoción no encontrada'
      });
    }

    // Usar soft delete: desactivar en lugar de eliminar
    await db.update('promociones',
      { activa: 0 },
      { id }
    );

    return res.json({
      success: true,
      message: 'Promoción eliminada exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar promoción:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al eliminar promoción',
      error: error.message
    });
  }
}

module.exports = {
  obtenerPromociones,
  obtenerPromocionesAdmin,
  obtenerPromocion,
  validarCodigoPromocional,
  obtenerPromocionesProducto,
  crearPromocion,
  actualizarPromocion,
  eliminarPromocion,
  usarPromocion
};
