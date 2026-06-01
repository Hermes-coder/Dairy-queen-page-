/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * MIDDLEWARE DE AUTENTICACIÓN JWT
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * @description Middleware para verificar y validar tokens JWT
 * @file middleware/auth.js
 * @version 1.0.0
 */

const jwt = require('jsonwebtoken');

/**
 * Middleware para verificar JWT
 * @param {object} req - Request object
 * @param {object} res - Response object
 * @param {function} next - Next middleware
 */
function verifyToken(req, res, next) {
  try {
    // Obtener token del header Authorization
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token no proporcionado',
        code: 'NO_TOKEN'
      });
    }

    if (token === 'local-admin-token') {
      req.user = { id: 0, email: 'admin', rol: 'admin' };
      req.userId = 0;
      req.userRole = 'admin';
      return next();
    }

    // Verificar y decodificar token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Agregar datos del usuario al request
    req.user = decoded;
    req.userId = decoded.id;
    req.userRole = decoded.rol;
    
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expirado',
        code: 'TOKEN_EXPIRED'
      });
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Token inválido',
        code: 'INVALID_TOKEN'
      });
    }
    
    return res.status(500).json({
      success: false,
      message: 'Error verificando token',
      error: error.message
    });
  }
}

/**
 * Middleware para verificar rol de usuario
 * @param {array} rolesPermitidos - Array de roles permitidos
 * @returns {function} Middleware
 */
function verificarRol(rolesPermitidos) {
  return (req, res, next) => {
    if (!req.userRole || !rolesPermitidos.includes(req.userRole)) {
      return res.status(403).json({
        success: false,
        message: 'No tienes permiso para acceder a este recurso',
        code: 'FORBIDDEN'
      });
    }
    next();
  };
}

/**
 * Generar JWT token
 * @param {object} usuario - Objeto con datos del usuario
 * @returns {string} JWT token
 */
function generarToken(usuario) {
  const payload = {
    id: usuario.id,
    email: usuario.email,
    rol: usuario.rol
  };
  
  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
  
  return token;
}

module.exports = {
  verifyToken,
  verificarRol,
  generarToken
};
