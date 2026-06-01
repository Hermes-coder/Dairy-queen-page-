# 🍦 DAIRY QUEEN API - Documentación Completa

## 📋 Tabla de Contenidos

- [Introducción](#introducción)
- [Instalación y Configuración](#instalación-y-configuración)
- [Autenticación](#autenticación)
- [Endpoints](#endpoints)
- [Ejemplos de Uso](#ejemplos-de-uso)
- [Códigos de Error](#códigos-de-error)

---

## Introducción

**Dairy Queen API** es una REST API construida con Node.js + Express que proporciona un sistema completo de gestión de pedidos, productos, tiendas y promociones para la cadena de heladerías Dairy Queen.

**Base URL:** `http://localhost:3000/api/v1`

### Características Principales

✅ Autenticación JWT  
✅ Sistema de roles (cliente, admin, gerente)  
✅ Multi-tienda  
✅ Carrito de compras  
✅ Sistema de promociones  
✅ Historial de compras  
✅ Búsqueda de tiendas cercanas  

---

## Instalación y Configuración

### Requisitos Previos

- **Node.js** 14+ 
- **npm** 6+
- **MySQL** 5.7+

### Pasos de Instalación

```bash
# 1. Navegar a la carpeta backend
cd backend

# 2. Instalar dependencias
npm install

# 3. Crear y configurar archivo .env
# (Copiar .env.example → .env)

# 4. Crear base de datos
mysql -u root < database.sql

# 5. Iniciar servidor
npm start

# O en modo desarrollo (con auto-reload)
npm run dev
```

### Estructura del Proyecto

```
backend/
├── config/
│   └── database.js          # Configuración MySQL
├── controllers/
│   ├── usuariosController.js      # Lógica de usuarios
│   ├── productosController.js     # Lógica de productos
│   ├── ordenesController.js       # Lógica de órdenes
│   ├── tiendasController.js       # Lógica de tiendas
│   └── promocionesController.js   # Lógica de promociones
├── middleware/
│   ├── auth.js              # Autenticación JWT
│   └── validation.js        # Validación con Joi
├── routes/
│   ├── usuarios.js
│   ├── productos.js
│   ├── ordenes.js
│   ├── tiendas.js
│   └── promociones.js
├── server.js                # Entrada principal
├── package.json
├── .env                     # Variables de entorno
└── database.sql             # Schema MySQL
```

---

## Autenticación

### JWT (JSON Web Token)

Todos los endpoints protegidos requieren un token JWT en el header:

```http
Authorization: Bearer <tu_jwt_token>
```

### Generar Token

**Endpoint:** `POST /api/v1/usuarios/login`

```json
{
  "email": "usuario@example.com",
  "contraseña": "password123"
}
```

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "nombre": "Juan Pérez",
    "email": "usuario@example.com",
    "rol": "cliente",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Roles y Permisos

| Rol | Permisos |
|-----|----------|
| **cliente** | Ver productos, crear órdenes, ver su perfil |
| **admin** | Todo + crear/editar productos, tiendas, promociones |
| **gerente** | Gestionar su tienda, ver órdenes de la tienda |

---

## Endpoints

### 1. USUARIOS

#### Registrarse
```http
POST /api/v1/usuarios/registro
```

**Body:**
```json
{
  "nombre": "Juan Pérez",
  "email": "juan@example.com",
  "contraseña": "Password123!",
  "confirmarContraseña": "Password123!",
  "direccion": "Calle Principal 123",
  "ciudad": "Buenos Aires"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Usuario registrado exitosamente",
  "data": {
    "id": 1,
    "nombre": "Juan Pérez",
    "email": "juan@example.com",
    "token": "eyJhbGc..."
  }
}
```

---

#### Iniciar Sesión
```http
POST /api/v1/usuarios/login
```

**Body:**
```json
{
  "email": "juan@example.com",
  "contraseña": "Password123!"
}
```

---

#### Obtener Perfil
```http
GET /api/v1/usuarios/perfil
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "nombre": "Juan Pérez",
    "email": "juan@example.com",
    "telefono": "1122334455",
    "direccion": "Calle Principal 123",
    "ciudad": "Buenos Aires",
    "rol": "cliente",
    "creado_en": "2024-01-15T10:30:00Z",
    "ultimo_acceso": "2024-01-20T15:45:00Z"
  }
}
```

---

#### Actualizar Perfil
```http
PUT /api/v1/usuarios/perfil
Authorization: Bearer <token>
```

**Body:**
```json
{
  "nombre": "Juan Carlos Pérez",
  "telefono": "1122334455",
  "direccion": "Calle Nueva 456",
  "ciudad": "La Plata"
}
```

---

#### Obtener Historial de Compras
```http
GET /api/v1/usuarios/historial-compras
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "total": 5,
  "data": [
    {
      "id": 1,
      "numero_orden": "DQ-1673628000123",
      "total": 450.50,
      "estado": "entregada",
      "tienda_nombre": "Dairy Queen Centro",
      "creado_en": "2024-01-20T10:30:00Z"
    }
  ]
}
```

---

### 2. PRODUCTOS

#### Obtener Todos los Productos
```http
GET /api/v1/productos?categoria_id=1&disponible=true
```

**Query Parameters:**
- `categoria_id` (opcional): Filtrar por categoría
- `disponible` (opcional): true/false

**Response (200):**
```json
{
  "success": true,
  "total": 12,
  "data": [
    {
      "id": 1,
      "nombre": "Helado Chocolate Premium",
      "descripcion": "Helado de chocolate belga 100% puro",
      "precio": 120.00,
      "categoria_id": 1,
      "calorias": 250,
      "tiempo_preparacion": 2,
      "imagen_url": "helado-chocolate.jpg",
      "disponible": true,
      "cantidad_vendidas": 156,
      "calificacion_promedio": 4.8,
      "popular": true
    }
  ]
}
```

---

#### Obtener Producto por ID
```http
GET /api/v1/productos/1
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "nombre": "Helado Chocolate Premium",
    "descripcion": "Helado de chocolate belga 100% puro",
    "precio": 120.00,
    "ingredientes": [
      {
        "id": 1,
        "nombre": "Cacao Belga",
        "alergenos": "Trazas de frutos secos",
        "es_principal": true,
        "cantidad": 100,
        "unidad": "g"
      }
    ]
  }
}
```

---

#### Obtener Productos Populares
```http
GET /api/v1/productos/populares
```

---

#### Obtener Categorías
```http
GET /api/v1/productos/categorias
```

**Response (200):**
```json
{
  "success": true,
  "total": 5,
  "data": [
    {
      "id": 1,
      "nombre": "Helados",
      "descripcion": "Helados clásicos",
      "icono": "🍦",
      "orden": 1,
      "activa": true
    }
  ]
}
```

---

#### Obtener Productos por Categoría
```http
GET /api/v1/productos/categorias/1/productos
```

---

#### Buscar Productos
```http
GET /api/v1/productos/buscar/chocolate
```

**Response (200):**
```json
{
  "success": true,
  "total": 3,
  "data": [
    {
      "id": 1,
      "nombre": "Helado Chocolate Premium",
      "precio": 120.00
    }
  ]
}
```

---

### 3. CARRITO

#### Ver Carrito
```http
GET /api/v1/ordenes/carrito
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "total": 2,
  "subtotal": 240.00,
  "data": [
    {
      "id": 5,
      "producto_id": 1,
      "nombre": "Helado Chocolate Premium",
      "cantidad": 2,
      "precio": 120.00,
      "imagen_url": "helado-chocolate.jpg",
      "instrucciones": "Extra de toppings",
      "fecha_agregado": "2024-01-20T15:30:00Z"
    }
  ]
}
```

---

#### Agregar al Carrito
```http
POST /api/v1/ordenes/carrito
Authorization: Bearer <token>
```

**Body:**
```json
{
  "producto_id": 1,
  "cantidad": 2,
  "instrucciones": "Extra de toppings"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Producto agregado al carrito",
  "data": {
    "id": 5,
    "producto_id": 1,
    "cantidad": 2,
    "nombre": "Helado Chocolate Premium",
    "precio": 120.00
  }
}
```

---

#### Eliminar del Carrito
```http
DELETE /api/v1/ordenes/carrito/5
Authorization: Bearer <token>
```

---

#### Limpiar Carrito
```http
DELETE /api/v1/ordenes/carrito
Authorization: Bearer <token>
```

---

### 4. ÓRDENES

#### Crear Orden
```http
POST /api/v1/ordenes
Authorization: Bearer <token>
```

**Body:**
```json
{
  "tienda_id": 1,
  "tipo_entrega": "delivery",
  "direccion_entrega": "Calle Principal 123, Buenos Aires",
  "instrucciones_especiales": "Sin ajo",
  "metodo_pago": "tarjeta_credito"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Orden creada exitosamente",
  "data": {
    "id": 10,
    "numero_orden": "DQ-1673628000123",
    "usuario_id": 1,
    "tienda_id": 1,
    "subtotal": 240.00,
    "impuestos": 38.40,
    "costo_envio": 50.00,
    "total": 328.40,
    "estado": "pendiente",
    "metodo_pago": "tarjeta_credito",
    "fecha_entrega_estimada": "2024-01-20T16:15:00Z"
  }
}
```

---

#### Obtener Órdenes del Usuario
```http
GET /api/v1/ordenes
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "total": 5,
  "data": [
    {
      "id": 10,
      "numero_orden": "DQ-1673628000123",
      "total": 328.40,
      "estado": "pendiente",
      "tipo_entrega": "delivery",
      "tienda_nombre": "Dairy Queen Centro",
      "creado_en": "2024-01-20T16:00:00Z"
    }
  ]
}
```

---

#### Obtener Detalle de Orden
```http
GET /api/v1/ordenes/10
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 10,
    "numero_orden": "DQ-1673628000123",
    "total": 328.40,
    "estado": "pendiente",
    "detalles": [
      {
        "id": 15,
        "producto_id": 1,
        "nombre": "Helado Chocolate Premium",
        "cantidad": 2,
        "precio_unitario": 120.00,
        "subtotal": 240.00,
        "imagen_url": "helado-chocolate.jpg"
      }
    ]
  }
}
```

---

#### Cancelar Orden
```http
DELETE /api/v1/ordenes/10
Authorization: Bearer <token>
```

---

### 5. TIENDAS

#### Obtener Todas las Tiendas
```http
GET /api/v1/tiendas
```

**Response (200):**
```json
{
  "success": true,
  "total": 3,
  "data": [
    {
      "id": 1,
      "nombre": "Dairy Queen Centro",
      "direccion": "Av. 9 de Julio 1234",
      "ciudad": "Buenos Aires",
      "provincia": "Buenos Aires",
      "codigo_postal": "1005",
      "telefono": "1122334455",
      "email": "centro@dairyqueen.com",
      "horario_apertura": "10:00:00",
      "horario_cierre": "23:00:00",
      "latitud": -34.6037,
      "longitud": -58.3816,
      "foto_url": "tienda-centro.jpg",
      "activa": true
    }
  ]
}
```

---

#### Obtener Tienda por ID
```http
GET /api/v1/tiendas/1
```

---

#### Obtener Tiendas Cercanas
```http
GET /api/v1/tiendas/cercanas?latitud=-34.6037&longitud=-58.3816&distancia=5
```

**Query Parameters:**
- `latitud` (requerido): Latitud del usuario
- `longitud` (requerido): Longitud del usuario
- `distancia` (opcional): Rádio en km (default: 5)

**Response (200):**
```json
{
  "success": true,
  "total": 2,
  "data": [
    {
      "id": 1,
      "nombre": "Dairy Queen Centro",
      "ciudad": "Buenos Aires",
      "distancia_km": 0.8
    }
  ]
}
```

---

#### Buscar Tiendas por Ciudad
```http
GET /api/v1/tiendas/buscar/ciudad/Buenos%20Aires
```

---

#### Obtener Estadísticas de Tienda
```http
GET /api/v1/tiendas/1/estadisticas
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "total_ordenes": 150,
    "ingresos_totales": 45000.00,
    "ordenes_hoy": 12,
    "ordenes_por_estado": [
      {
        "estado": "entregada",
        "total": 120
      },
      {
        "estado": "cancelada",
        "total": 15
      }
    ]
  }
}
```

---

### 6. PROMOCIONES

#### Obtener Promociones Activas
```http
GET /api/v1/promociones?tienda_id=1
```

**Query Parameters:**
- `tienda_id` (opcional): Filtrar por tienda

**Response (200):**
```json
{
  "success": true,
  "total": 3,
  "data": [
    {
      "id": 1,
      "titulo": "50% Off en Helados",
      "descripcion": "Promoción especial de verano",
      "tipo": "porcentaje",
      "valor": 50,
      "codigo_promocional": "VERANO50",
      "min_compra": 100.00,
      "fecha_inicio": "2024-01-01",
      "fecha_fin": "2024-01-31",
      "cantidad_usos_actual": 45,
      "cantidad_usos_maxima": 100
    }
  ]
}
```

---

#### Validar Código Promocional
```http
POST /api/v1/promociones/validar-codigo
```

**Body:**
```json
{
  "codigo": "VERANO50",
  "monto_orden": 250.00
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Código válido",
  "data": {
    "promocion_id": 1,
    "tipo": "porcentaje",
    "descuento": 125.00,
    "valor_original": 50,
    "descripcion": "Promoción especial de verano"
  }
}
```

---

#### Obtener Promociones de Producto
```http
GET /api/v1/promociones/producto/1
```

---

## Ejemplos de Uso

### Ejemplo 1: Flujo Completo de Compra

```javascript
// 1. Registrar usuario
const registro = await fetch('http://localhost:3000/api/v1/usuarios/registro', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    nombre: "Juan Pérez",
    email: "juan@example.com",
    contraseña: "Password123!",
    confirmarContraseña: "Password123!"
  })
});
const { data } = await registro.json();
const token = data.token;

// 2. Ver productos
const productos = await fetch('http://localhost:3000/api/v1/productos', {
  headers: { 'Authorization': `Bearer ${token}` }
});

// 3. Agregar al carrito
await fetch('http://localhost:3000/api/v1/ordenes/carrito', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    producto_id: 1,
    cantidad: 2
  })
});

// 4. Crear orden
const orden = await fetch('http://localhost:3000/api/v1/ordenes', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    tienda_id: 1,
    tipo_entrega: "delivery",
    direccion_entrega: "Calle Principal 123",
    metodo_pago: "tarjeta_credito"
  })
});
```

---

## Códigos de Error

### Códigos HTTP

| Código | Significado |
|--------|------------|
| **200** | OK - Solicitud exitosa |
| **201** | Created - Recurso creado |
| **400** | Bad Request - Datos inválidos |
| **401** | Unauthorized - Token inválido/expirado |
| **403** | Forbidden - Sin permisos |
| **404** | Not Found - Recurso no existe |
| **500** | Internal Server Error - Error del servidor |

---

### Códigos de Respuesta Personalizados

| Código | Descripción |
|--------|------------|
| `INVALID_EMAIL` | Email ya registrado |
| `INVALID_PASSWORD` | Contraseña incorrecta |
| `NOT_FOUND` | Recurso no encontrado |
| `UNAUTHORIZED` | No autorizado |
| `EMPTY_CART` | Carrito vacío |
| `INVALID_CODE` | Código promocional inválido |
| `CODE_LIMIT_EXCEEDED` | Código agotado |
| `MIN_AMOUNT_NOT_MET` | Compra mínima no alcanzada |
| `CANNOT_CANCEL` | No se puede cancelar la orden |

---

## Respuesta de Error Estándar

```json
{
  "success": false,
  "message": "Descripción del error",
  "code": "ERROR_CODE",
  "error": "Detalles técnicos (en desarrollo)"
}
```

---

## Notas Importantes

- 🔐 **Seguridad**: Todos los tokens expiran en 7 días
- 📊 **Rate Limiting**: Próximamente
- 💾 **Caché**: Próximamente
- 📱 **WebSocket**: Para actualizaciones en tiempo real de órdenes (próximamente)

---

**Última actualización:** 20 de Enero, 2024  
**Versión API:** 1.0.0
