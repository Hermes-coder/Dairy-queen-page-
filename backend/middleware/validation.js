/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * MIDDLEWARE DE VALIDACIÓN
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * @description Middleware para validar datos con Joi
 * @file middleware/validation.js
 * @version 1.0.0
 */

const Joi = require('joi');

/**
 * Middleware para validar request
 * @param {object} schema - Schema de Joi
 * @returns {function} Middleware
 */
function validar(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const detalles = error.details.map(detail => ({
        campo: detail.path.join('.'),
        mensaje: detail.message
      }));

      return res.status(400).json({
        success: false,
        message: 'Errores de validación',
        code: 'VALIDATION_ERROR',
        detalles
      });
    }

    req.body = value;
    next();
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// SCHEMAS DE VALIDACIÓN
// ═══════════════════════════════════════════════════════════════════════════════

const registroSchema = Joi.object({
  nombre: Joi.string().required().min(2).max(100),
  email: Joi.string().email().required(),
  telefono: Joi.string().optional(),
  contraseña: Joi.string().required().min(6).max(255),
  confirmarContraseña: Joi.string().required().valid(Joi.ref('contraseña')),
  direccion: Joi.string().optional(),
  ciudad: Joi.string().optional()
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  contraseña: Joi.string().required()
});

const crearProductoSchema = Joi.object({
  nombre: Joi.string().required().min(2).max(150),
  descripcion: Joi.string().required(),
  precio: Joi.number().required().positive(),
  categoria_id: Joi.number().required().positive(),
  calorias: Joi.number().optional(),
  tiempo_preparacion: Joi.number().optional().positive()
});

const crearOrdenSchema = Joi.object({
  tienda_id: Joi.number().required().positive(),
  tipo_entrega: Joi.string().required().valid('recoger', 'delivery'),
  direccion_entrega: Joi.string().when('tipo_entrega', {
    is: 'delivery',
    then: Joi.required(),
    otherwise: Joi.optional()
  }),
  instrucciones_especiales: Joi.string().optional(),
  metodo_pago: Joi.string().required().valid('efectivo', 'tarjeta', 'digital'),
  items: Joi.array().items(
    Joi.object({
      producto_id: Joi.number().required().positive(),
      cantidad: Joi.number().required().positive(),
      instrucciones: Joi.string().optional()
    })
  ).required()
});

const crearTiendaSchema = Joi.object({
  nombre: Joi.string().required().max(150),
  direccion: Joi.string().required().max(255),
  ciudad: Joi.string().required().max(100),
  telefono: Joi.string().required(),
  horario_apertura: Joi.string().optional(),
  horario_cierre: Joi.string().optional(),
  latitud: Joi.number().optional(),
  longitud: Joi.number().optional()
});

const crearPromocionSchema = Joi.object({
  titulo: Joi.string().required().max(150),
  descripcion: Joi.string().required(),
  tipo: Joi.string().required().valid('porcentaje', 'cantidad_fija', '2x1', 'combo', 'envio_gratis'),
  valor: Joi.number().optional(),
  producto_id: Joi.number().optional(),
  categoria_id: Joi.number().optional(),
  tienda_id: Joi.number().optional(),
  fecha_inicio: Joi.date().required(),
  fecha_fin: Joi.date().required().greater(Joi.ref('fecha_inicio')),
  codigo_promocional: Joi.string().optional()
});

module.exports = {
  validar,
  registroSchema,
  loginSchema,
  crearProductoSchema,
  crearOrdenSchema,
  crearTiendaSchema,
  crearPromocionSchema
};
