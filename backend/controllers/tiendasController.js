/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * CONTROLADOR DE TIENDAS
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * @description Manejo de tiendas, ubicaciones y información
 * @file controllers/tiendasController.js
 * @version 1.0.0
 */

const db = require('../config/database');

/**
 * Obtener todas las tiendas
 * @route GET /api/tiendas
 * @returns {array} Lista de tiendas
 */
async function obtenerTiendas(req, res) {
  try {
    const tiendas = await db.getAll(
      `SELECT id, nombre, direccion, ciudad, provincia, codigo_postal, 
              telefono, email, horario_apertura, horario_cierre, latitud, 
              longitud, foto_url, activa
       FROM tiendas WHERE activa = TRUE
       ORDER BY ciudad ASC`
    );

    return res.json({
      success: true,
      total: tiendas.length,
      data: tiendas
    });
  } catch (error) {
    console.error('Error al obtener tiendas:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener tiendas',
      error: error.message
    });
  }
}

/**
 * Obtener tienda por ID
 * @route GET /api/tiendas/:id
 * @returns {object} Detalle de tienda
 */
async function obtenerTienda(req, res) {
  try {
    const { id } = req.params;

    const tienda = await db.getOne(
      `SELECT * FROM tiendas WHERE id = ? AND activa = TRUE`,
      [id]
    );

    if (!tienda) {
      return res.status(404).json({
        success: false,
        message: 'Tienda no encontrada',
        code: 'NOT_FOUND'
      });
    }

    // Obtener órdenes recientes (para admin)
    const ordenesRecientes = await db.getAll(
      `SELECT id, numero_orden, total, estado, creado_en 
       FROM ordenes 
       WHERE tienda_id = ? 
       ORDER BY creado_en DESC 
       LIMIT 5`,
      [id]
    );

    tienda.ordenes_recientes = ordenesRecientes;

    return res.json({
      success: true,
      data: tienda
    });
  } catch (error) {
    console.error('Error al obtener tienda:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener tienda',
      error: error.message
    });
  }
}

/**
 * Buscar tiendas por ciudad
 * @route GET /api/tiendas/buscar/ciudad/:ciudad
 * @returns {array} Tiendas en la ciudad
 */
async function buscarTiendasPorCiudad(req, res) {
  try {
    const { ciudad } = req.params;

    const tiendas = await db.getAll(
      `SELECT * FROM tiendas 
       WHERE ciudad LIKE ? AND activa = TRUE`,
      [`%${ciudad}%`]
    );

    return res.json({
      success: true,
      total: tiendas.length,
      data: tiendas
    });
  } catch (error) {
    console.error('Error al buscar tiendas:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al buscar tiendas',
      error: error.message
    });
  }
}

/**
 * Obtener tiendas cercanas (por coordenadas)
 * @route GET /api/tiendas/cercanas?latitud=X&longitud=Y&distancia=5
 * @query {number} latitud - Latitud del usuario
 * @query {number} longitud - Longitud del usuario
 * @query {number} distancia - Distancia en km (default: 5)
 * @returns {array} Tiendas cercanas
 */
async function obtenerTiendasCercanas(req, res) {
  try {
    const { latitud, longitud, distancia = 5 } = req.query;

    if (!latitud || !longitud) {
      return res.status(400).json({
        success: false,
        message: 'Se requieren latitud y longitud',
        code: 'MISSING_COORDINATES'
      });
    }

    // Fórmula Haversine simplificada (aproximación)
    const tiendas = await db.getAll(
      `SELECT *, 
       (6371 * ACOS(COS(RADIANS(90-?)) * COS(RADIANS(90-latitud)) + 
        SIN(RADIANS(90-?)) * SIN(RADIANS(90-latitud)) * 
        COS(RADIANS(? - longitud)))) as distancia_km
       FROM tiendas 
       WHERE activa = TRUE
       HAVING distancia_km <= ?
       ORDER BY distancia_km ASC`,
      [latitud, latitud, longitud, distancia]
    );

    return res.json({
      success: true,
      total: tiendas.length,
      data: tiendas
    });
  } catch (error) {
    console.error('Error al obtener tiendas cercanas:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener tiendas cercanas',
      error: error.message
    });
  }
}

/**
 * Crear tienda (solo admin)
 * @route POST /api/tiendas
 * @returns {object} Tienda creada
 */
async function crearTienda(req, res) {
  try {
    const { nombre, direccion, ciudad, provincia, codigo_postal, telefono, email, horario_apertura, horario_cierre, latitud, longitud } = req.body;

    const result = await db.insert('tiendas', {
      nombre,
      direccion,
      ciudad,
      provincia: provincia ?? null,
      codigo_postal: codigo_postal ?? null,
      telefono,
      email: email ?? null,
      horario_apertura: horario_apertura || '10:00:00',
      horario_cierre: horario_cierre || '23:00:00',
      latitud: latitud ?? null,
      longitud: longitud ?? null,
      activa: true
    });

    const tienda = await db.getOne(
      'SELECT * FROM tiendas WHERE id = ?',
      [result.insertId]
    );

    return res.status(201).json({
      success: true,
      message: 'Tienda creada exitosamente',
      data: tienda
    });
  } catch (error) {
    console.error('Error al crear tienda:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al crear tienda',
      error: error.message
    });
  }
}

/**
 * Actualizar tienda (solo admin)
 * @route PUT /api/tiendas/:id
 * @returns {object} Tienda actualizada
 */
async function actualizarTienda(req, res) {
  try {
    const { id } = req.params;
    const datosActualizar = req.body;

    // Verificar que la tienda existe
    const tiendaExiste = await db.getOne(
      'SELECT id FROM tiendas WHERE id = ?',
      [id]
    );

    if (!tiendaExiste) {
      return res.status(404).json({
        success: false,
        message: 'Tienda no encontrada',
        code: 'NOT_FOUND'
      });
    }

    await db.update('tiendas', datosActualizar, { id });

    const tiendaActualizada = await db.getOne(
      'SELECT * FROM tiendas WHERE id = ?',
      [id]
    );

    return res.json({
      success: true,
      message: 'Tienda actualizada exitosamente',
      data: tiendaActualizada
    });
  } catch (error) {
    console.error('Error al actualizar tienda:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al actualizar tienda',
      error: error.message
    });
  }
}

/**
 * Obtener estadísticas de tienda
 * @route GET /api/tiendas/:id/estadisticas
 * @returns {object} Estadísticas de la tienda
 */
async function obtenerEstadisticasTienda(req, res) {
  try {
    const { id } = req.params;

    // Verificar que la tienda existe
    const tiendaExiste = await db.getOne(
      'SELECT id FROM tiendas WHERE id = ?',
      [id]
    );

    if (!tiendaExiste) {
      return res.status(404).json({
        success: false,
        message: 'Tienda no encontrada',
        code: 'NOT_FOUND'
      });
    }

    // Órdenes totales
    const totalOrdenes = await db.getOne(
      `SELECT COUNT(*) as total FROM ordenes WHERE tienda_id = ?`,
      [id]
    );

    // Ingresos totales
    const ingresosTotales = await db.getOne(
      `SELECT SUM(total) as total FROM ordenes WHERE tienda_id = ? AND estado = 'entregada'`,
      [id]
    );

    // Órdenes hoy
    const ordenesHoy = await db.getOne(
      `SELECT COUNT(*) as total FROM ordenes 
       WHERE tienda_id = ? AND DATE(creado_en) = CURDATE()`,
      [id]
    );

    // Órdenes por estado
    const ordenesEstado = await db.getAll(
      `SELECT estado, COUNT(*) as total 
       FROM ordenes 
       WHERE tienda_id = ? 
       GROUP BY estado`,
      [id]
    );

    return res.json({
      success: true,
      data: {
        total_ordenes: totalOrdenes.total || 0,
        ingresos_totales: ingresosTotales.total || 0,
        ordenes_hoy: ordenesHoy.total || 0,
        ordenes_por_estado: ordenesEstado
      }
    });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener estadísticas',
      error: error.message
    });
  }
}

module.exports = {
  obtenerTiendas,
  obtenerTienda,
  buscarTiendasPorCiudad,
  obtenerTiendasCercanas,
  crearTienda,
  actualizarTienda,
  obtenerEstadisticasTienda
};
