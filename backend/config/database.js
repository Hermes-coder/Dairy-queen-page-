/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * CONFIGURACIÓN DE BASE DE DATOS - MySQL
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * @description Configuración y conexión a MySQL para Dairy Queen API
 * @file config/database.js
 * @version 1.0.0
 */

const mysql = require('mysql2/promise');

// Crear pool de conexiones
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE || 'dairy_queen',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelayMs: 0,
});

// Probar conexión
pool.getConnection()
  .then(() => {
    console.log('✅ Conexión a MySQL exitosa');
  })
  .catch(err => {
    console.error('❌ Error de conexión a MySQL:', err.message);
  });

/**
 * Ejecutar query SQL
 * @param {string} sql - Query SQL
 * @param {array} values - Parámetros para la query
 * @returns {Promise} Resultado de la query
 */
async function query(sql, values = []) {
  try {
    const connection = await pool.getConnection();
    const [results] = await connection.execute(sql, values);
    connection.release();
    return results;
  } catch (error) {
    console.error('Error en query:', error);
    throw error;
  }
}

/**
 * Obtener una sola fila
 * @param {string} sql - Query SQL
 * @param {array} values - Parámetros para la query
 * @returns {Promise} Una fila o null
 */
async function getOne(sql, values = []) {
  const results = await query(sql, values);
  return results.length > 0 ? results[0] : null;
}

/**
 * Obtener múltiples filas
 * @param {string} sql - Query SQL
 * @param {array} values - Parámetros para la query
 * @returns {Promise} Array de filas
 */
async function getAll(sql, values = []) {
  return await query(sql, values);
}

/**
 * Insertar una fila
 * @param {string} tabla - Nombre de la tabla
 * @param {object} datos - Objeto con los datos a insertar
 * @returns {Promise} Resultado de la inserción
 */
async function insert(tabla, datos) {
  const columnas = Object.keys(datos);
  const valores = Object.values(datos);
  const placeholders = columnas.map(() => '?').join(', ');
  
  const sql = `INSERT INTO ${tabla} (${columnas.join(', ')}) VALUES (${placeholders})`;
  
  return await query(sql, valores);
}

/**
 * Actualizar filas
 * @param {string} tabla - Nombre de la tabla
 * @param {object} datos - Objeto con los datos a actualizar
 * @param {object} condicion - Objeto con la condición WHERE
 * @returns {Promise} Resultado de la actualización
 */
async function update(tabla, datos, condicion) {
  const setValues = Object.keys(datos).map(key => `${key} = ?`).join(', ');
  const condicionKeys = Object.keys(condicion);
  const whereClause = condicionKeys.map(key => `${key} = ?`).join(' AND ');
  
  const valores = [...Object.values(datos), ...Object.values(condicion)];
  const sql = `UPDATE ${tabla} SET ${setValues} WHERE ${whereClause}`;
  
  return await query(sql, valores);
}

/**
 * Eliminar filas
 * @param {string} tabla - Nombre de la tabla
 * @param {object} condicion - Objeto con la condición WHERE
 * @returns {Promise} Resultado de la eliminación
 */
async function remove(tabla, condicion) {
  const condicionKeys = Object.keys(condicion);
  const whereClause = condicionKeys.map(key => `${key} = ?`).join(' AND ');
  const valores = Object.values(condicion);
  
  const sql = `DELETE FROM ${tabla} WHERE ${whereClause}`;
  
  return await query(sql, valores);
}

module.exports = {
  pool,
  query,
  getOne,
  getAll,
  insert,
  update,
  remove
};
