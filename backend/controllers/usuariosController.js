/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * CONTROLADOR DE USUARIOS
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * @description Manejo de registro, login, perfil y gestión de usuarios
 * @file controllers/usuariosController.js
 * @version 1.0.0
 */

const bcrypt = require('bcryptjs');
const db = require('../config/database');
const { generarToken } = require('../middleware/auth');

/**
 * Registrar nuevo usuario
 * @route POST /api/usuarios/registro
 * @param {string} nombre - Nombre completo
 * @param {string} email - Email único
 * @param {string} contraseña - Contraseña
 * @returns {object} Usuario registrado + token
 */
async function registro(req, res) {
  try {
    const { nombre, email, telefono, contraseña, direccion, ciudad } = req.body;

    // Verificar si el email ya existe
    const usuarioExistente = await db.getOne(
      'SELECT id FROM usuarios WHERE email = ?',
      [email]
    );

    if (usuarioExistente) {
      return res.status(400).json({
        success: false,
        message: 'El email ya está registrado',
        code: 'EMAIL_EXISTS'
      });
    }

    // Hash de la contraseña
    const salt = await bcrypt.genSalt(10);
    const contraseñaHasheada = await bcrypt.hash(contraseña, salt);

    // Crear usuario
    const result = await db.insert('usuarios', {
      nombre,
      email,
      telefono: telefono || null,
      contraseña: contraseñaHasheada,
      direccion: direccion || null,
      ciudad: ciudad || null,
      rol: 'cliente'
    });

    // Obtener usuario creado
    const usuarioNuevo = await db.getOne(
      'SELECT id, nombre, email, rol, fecha_registro FROM usuarios WHERE id = ?',
      [result.insertId]
    );

    // Generar token
    const token = generarToken(usuarioNuevo);

    return res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente',
      data: {
        usuario: usuarioNuevo,
        token
      }
    });
  } catch (error) {
    console.error('Error en registro:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al registrar usuario',
      error: error.message
    });
  }
}

/**
 * Login de usuario
 * @route POST /api/usuarios/login
 * @param {string} email - Email del usuario
 * @param {string} contraseña - Contraseña
 * @returns {object} Usuario autenticado + token
 */
async function login(req, res) {
  try {
    const { email, contraseña } = req.body;

    // Buscar usuario
    const usuario = await db.getOne(
      'SELECT * FROM usuarios WHERE email = ?',
      [email]
    );

    if (!usuario) {
      return res.status(401).json({
        success: false,
        message: 'Email o contraseña incorrectos',
        code: 'INVALID_CREDENTIALS'
      });
    }

    // Verificar contraseña
    const contraseñaValida = await bcrypt.compare(contraseña, usuario.contraseña);

    if (!contraseñaValida) {
      return res.status(401).json({
        success: false,
        message: 'Email o contraseña incorrectos',
        code: 'INVALID_CREDENTIALS'
      });
    }

    // Actualizar último acceso
    await db.update('usuarios', { ultimo_acceso: new Date() }, { id: usuario.id });

    // Generar token
    const token = generarToken(usuario);

    // Responder sin la contraseña
    const { contraseña: _, ...usuarioSinContraseña } = usuario;

    return res.json({
      success: true,
      message: 'Inicio de sesión exitoso',
      data: {
        usuario: usuarioSinContraseña,
        token
      }
    });
  } catch (error) {
    console.error('Error en login:', error);
    return res.status(500).json({
      success: false,
      message: 'Error en el inicio de sesión',
      error: error.message
    });
  }
}

/**
 * Obtener perfil del usuario autenticado
 * @route GET /api/usuarios/perfil
 * @returns {object} Datos del usuario
 */
async function obtenerPerfil(req, res) {
  try {
    const usuario = await db.getOne(
      'SELECT id, nombre, email, telefono, rol, direccion, ciudad, puntos_lealtad, foto_perfil FROM usuarios WHERE id = ?',
      [req.userId]
    );

    if (!usuario) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado',
        code: 'NOT_FOUND'
      });
    }

    return res.json({
      success: true,
      data: usuario
    });
  } catch (error) {
    console.error('Error al obtener perfil:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener perfil',
      error: error.message
    });
  }
}

/**
 * Actualizar perfil del usuario
 * @route PUT /api/usuarios/perfil
 * @param {string} nombre - Nombre (opcional)
 * @param {string} telefono - Teléfono (opcional)
 * @param {string} direccion - Dirección (opcional)
 * @param {string} ciudad - Ciudad (opcional)
 * @returns {object} Perfil actualizado
 */
async function actualizarPerfil(req, res) {
  try {
    const { nombre, telefono, direccion, ciudad } = req.body;

    // Construir objeto de actualización
    const actualizado = {};
    if (nombre) actualizado.nombre = nombre;
    if (telefono) actualizado.telefono = telefono;
    if (direccion) actualizado.direccion = direccion;
    if (ciudad) actualizado.ciudad = ciudad;

    await db.update('usuarios', actualizado, { id: req.userId });

    // Obtener usuario actualizado
    const usuarioActualizado = await db.getOne(
      'SELECT id, nombre, email, telefono, rol, direccion, ciudad FROM usuarios WHERE id = ?',
      [req.userId]
    );

    return res.json({
      success: true,
      message: 'Perfil actualizado exitosamente',
      data: usuarioActualizado
    });
  } catch (error) {
    console.error('Error al actualizar perfil:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al actualizar perfil',
      error: error.message
    });
  }
}

/**
 * Obtener todos los usuarios (solo admin)
 * @route GET /api/usuarios
 * @returns {array} Lista de usuarios
 */
async function obtenerUsuarios(req, res) {
  try {
    const usuarios = await db.getAll(
      'SELECT id, nombre, email, rol, ciudad, activo, fecha_registro FROM usuarios'
    );

    return res.json({
      success: true,
      total: usuarios.length,
      data: usuarios
    });
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener usuarios',
      error: error.message
    });
  }
}

/**
 * Obtener historial de compras del usuario
 * @route GET /api/usuarios/historial-compras
 * @returns {array} Órdenes del usuario
 */
async function obtenerHistorialCompras(req, res) {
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
    console.error('Error al obtener historial:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener historial de compras',
      error: error.message
    });
  }
}

module.exports = {
  registro,
  login,
  obtenerPerfil,
  actualizarPerfil,
  obtenerUsuarios,
  obtenerHistorialCompras
};
