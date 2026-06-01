/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * CONTROLADOR DE ÓRDENES
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * @description Manejo de órdenes, carrito y pagos
 * @file controllers/ordenesController.js
 * @version 1.0.0
 */

const db = require('../config/database');

// ═══════════════════════════════════════════════════════════════════════════════
// CARRITO
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Obtener carrito del usuario
 * @route GET /api/carrito
 * @returns {array} Items en el carrito
 */
async function obtenerCarrito(req, res) {
  try {
    const items = await db.getAll(
      `SELECT c.id, c.producto_id, c.cantidad, c.instrucciones,
              p.nombre, p.precio, p.imagen_url, c.fecha_agregado
       FROM carrito c
       JOIN productos p ON c.producto_id = p.id
       WHERE c.usuario_id = ?
       ORDER BY c.fecha_agregado DESC`,
      [req.userId]
    );

    // Calcular total
    const total = items.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);

    return res.json({
      success: true,
      total: items.length,
      subtotal: total,
      data: items
    });
  } catch (error) {
    console.error('Error al obtener carrito:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener carrito',
      error: error.message
    });
  }
}

/**
 * Agregar producto al carrito
 * @route POST /api/carrito
 * @param {number} producto_id - ID del producto
 * @param {number} cantidad - Cantidad
 * @param {string} instrucciones - Instrucciones especiales (opcional)
 * @returns {object} Item agregado
 */
async function agregarAlCarrito(req, res) {
  try {
    const { producto_id, cantidad, instrucciones } = req.body;

    // Verificar que el producto existe
    const producto = await db.getOne(
      'SELECT id FROM productos WHERE id = ?',
      [producto_id]
    );

    if (!producto) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado',
        code: 'NOT_FOUND'
      });
    }

    // Verificar si ya está en el carrito
    const itemExistente = await db.getOne(
      'SELECT id FROM carrito WHERE usuario_id = ? AND producto_id = ?',
      [req.userId, producto_id]
    );

    if (itemExistente) {
      // Actualizar cantidad
      await db.update('carrito',
        { cantidad: cantidad },
        { usuario_id: req.userId, producto_id: producto_id }
      );
    } else {
      // Insertar nuevo item
      await db.insert('carrito', {
        usuario_id: req.userId,
        producto_id,
        cantidad,
        instrucciones
      });
    }

    const item = await db.getOne(
      `SELECT c.id, c.producto_id, c.cantidad, c.instrucciones,
              p.nombre, p.precio FROM carrito c
       JOIN productos p ON c.producto_id = p.id
       WHERE c.usuario_id = ? AND c.producto_id = ?`,
      [req.userId, producto_id]
    );

    return res.status(201).json({
      success: true,
      message: 'Producto agregado al carrito',
      data: item
    });
  } catch (error) {
    console.error('Error al agregar al carrito:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al agregar al carrito',
      error: error.message
    });
  }
}

/**
 * Eliminar producto del carrito
 * @route DELETE /api/carrito/:carritoItemId
 * @returns {object} Confirmación
 */
async function eliminarDelCarrito(req, res) {
  try {
    const { carritoItemId } = req.params;

    await db.remove('carrito', {
      id: carritoItemId,
      usuario_id: req.userId
    });

    return res.json({
      success: true,
      message: 'Producto eliminado del carrito'
    });
  } catch (error) {
    console.error('Error al eliminar del carrito:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al eliminar del carrito',
      error: error.message
    });
  }
}

/**
 * Limpiar carrito
 * @route DELETE /api/carrito
 * @returns {object} Confirmación
 */
async function limpiarCarrito(req, res) {
  try {
    await db.remove('carrito', { usuario_id: req.userId });

    return res.json({
      success: true,
      message: 'Carrito vaciado'
    });
  } catch (error) {
    console.error('Error al limpiar carrito:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al limpiar carrito',
      error: error.message
    });
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// ÓRDENES
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Crear orden desde el carrito
 * @route POST /api/ordenes
 * @param {number} tienda_id - ID de la tienda
 * @param {string} tipo_entrega - 'recoger' o 'delivery'
 * @param {string} metodo_pago - Método de pago
 * @returns {object} Orden creada
 */
async function crearOrden(req, res) {
  try {
    const { tienda_id, tipo_entrega, direccion_entrega, instrucciones_especiales, metodo_pago } = req.body;

    // Obtener items del carrito
    const itemsCarrito = await db.getAll(
      `SELECT c.producto_id, c.cantidad, c.instrucciones, p.precio
       FROM carrito c
       JOIN productos p ON c.producto_id = p.id
       WHERE c.usuario_id = ?`,
      [req.userId]
    );

    if (itemsCarrito.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'El carrito está vacío',
        code: 'EMPTY_CART'
      });
    }

    // Calcular totales
    const subtotal = itemsCarrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    const impuestos = subtotal * 0.16; // IVA 16%
    const costo_envio = tipo_entrega === 'delivery' ? 50 : 0;
    const total = subtotal + impuestos + costo_envio;

    // Generar número de orden único
    const numero_orden = `DQ-${Date.now()}`;

    // Crear orden
    const resultOrden = await db.insert('ordenes', {
      numero_orden,
      usuario_id: req.userId,
      tienda_id,
      subtotal,
      impuestos,
      costo_envio,
      total,
      estado: 'pendiente',
      tipo_entrega,
      direccion_entrega,
      instrucciones_especiales,
      metodo_pago,
      fecha_entrega_estimada: new Date(Date.now() + 45 * 60000) // 45 minutos
    });

    const ordenId = resultOrden.insertId;

    // Insertar detalles de la orden
    for (const item of itemsCarrito) {
      await db.insert('orden_detalles', {
        orden_id: ordenId,
        producto_id: item.producto_id,
        cantidad: item.cantidad,
        precio_unitario: item.precio,
        subtotal: item.precio * item.cantidad,
        instrucciones_especiales: item.instrucciones
      });

      // Actualizar cantidad vendida del producto
      await db.query(
        'UPDATE productos SET cantidad_vendidas = cantidad_vendidas + 1 WHERE id = ?',
        [item.producto_id]
      );
    }

    // Registrar en historial
    await db.insert('historial_compras', {
      usuario_id: req.userId,
      orden_id: ordenId,
      accion: 'creada',
      detalles: JSON.stringify({ metodo_pago, tipo_entrega })
    });

    // Limpiar carrito
    await db.remove('carrito', { usuario_id: req.userId });

    // Obtener orden completa
    const ordenCompleta = await db.getOne(
      'SELECT * FROM ordenes WHERE id = ?',
      [ordenId]
    );

    return res.status(201).json({
      success: true,
      message: 'Orden creada exitosamente',
      data: ordenCompleta
    });
  } catch (error) {
    console.error('Error al crear orden:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al crear orden',
      error: error.message
    });
  }
}

/**
 * Obtener órdenes del usuario
 * @route GET /api/ordenes
 * @returns {array} Lista de órdenes
 */
async function obtenerOrdenes(req, res) {
  try {
    const ordenes = await db.getAll(
      `SELECT o.id, o.numero_orden, o.total, o.estado, o.tipo_entrega,
              o.creado_en, t.nombre as tienda_nombre
       FROM ordenes o
       JOIN tiendas t ON o.tienda_id = t.id
       WHERE o.usuario_id = ?
       ORDER BY o.creado_en DESC`,
      [req.userId]
    );

    return res.json({
      success: true,
      total: ordenes.length,
      data: ordenes
    });
  } catch (error) {
    console.error('Error al obtener órdenes:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener órdenes',
      error: error.message
    });
  }
}

/**
 * Obtener detalle de una orden
 * @route GET /api/ordenes/:ordenId
 * @returns {object} Orden con detalles
 */
async function obtenerOrden(req, res) {
  try {
    const { ordenId } = req.params;

    const orden = await db.getOne(
      'SELECT * FROM ordenes WHERE id = ? AND usuario_id = ?',
      [ordenId, req.userId]
    );

    if (!orden) {
      return res.status(404).json({
        success: false,
        message: 'Orden no encontrada',
        code: 'NOT_FOUND'
      });
    }

    // Obtener detalles
    const detalles = await db.getAll(
      `SELECT od.id, od.producto_id, od.cantidad, od.precio_unitario,
              od.subtotal, p.nombre, p.imagen_url
       FROM orden_detalles od
       JOIN productos p ON od.producto_id = p.id
       WHERE od.orden_id = ?`,
      [ordenId]
    );

    orden.detalles = detalles;

    return res.json({
      success: true,
      data: orden
    });
  } catch (error) {
    console.error('Error al obtener orden:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener orden',
      error: error.message
    });
  }
}

/**
 * Cancelar orden
 * @route DELETE /api/ordenes/:ordenId
 * @returns {object} Confirmación
 */
async function cancelarOrden(req, res) {
  try {
    const { ordenId } = req.params;

    const orden = await db.getOne(
      'SELECT * FROM ordenes WHERE id = ? AND usuario_id = ?',
      [ordenId, req.userId]
    );

    if (!orden) {
      return res.status(404).json({
        success: false,
        message: 'Orden no encontrada',
        code: 'NOT_FOUND'
      });
    }

    if (orden.estado !== 'pendiente' && orden.estado !== 'confirmada') {
      return res.status(400).json({
        success: false,
        message: 'Solo se pueden cancelar órdenes pendientes o confirmadas',
        code: 'CANNOT_CANCEL'
      });
    }

    // Actualizar estado
    await db.update('ordenes',
      { estado: 'cancelada' },
      { id: ordenId }
    );

    // Registrar en historial
    await db.insert('historial_compras', {
      usuario_id: req.userId,
      orden_id: ordenId,
      accion: 'cancelada',
      detalles: JSON.stringify({ motivo: 'Cancelada por el cliente' })
    });

    return res.json({
      success: true,
      message: 'Orden cancelada exitosamente'
    });
  } catch (error) {
    console.error('Error al cancelar orden:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al cancelar orden',
      error: error.message
    });
  }
}

module.exports = {
  obtenerCarrito,
  agregarAlCarrito,
  eliminarDelCarrito,
  limpiarCarrito,
  crearOrden,
  obtenerOrdenes,
  obtenerOrden,
  cancelarOrden
};
