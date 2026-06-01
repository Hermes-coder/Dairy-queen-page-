# 🍦 Backend - Dairy Queen API

> **API REST** completa para gestión de heladerías con autenticación JWT, multi-tienda, sistema de órdenes y promociones.

## 🚀 Inicio Rápido

### 1️⃣ Instalar Dependencias
```bash
npm install
```

### 2️⃣ Configurar Base de Datos

```bash
# Crear base de datos MySQL
mysql -u root < database.sql

# O en Windows (si MySQL está en PATH)
mysql -u root < database.sql
```

### 3️⃣ Configurar Variables de Entorno

Editar archivo `.env`:
```env
PORT=3000
NODE_ENV=development

# Base de datos
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_DATABASE=dairy_queen

# JWT
JWT_SECRET=tu_secreto_muy_seguro_aqui
JWT_EXPIRE=7d

# CORS
CORS_ORIGIN=localhost:3000,localhost:8000,localhost:5500

# Archivos
MAX_FILE_SIZE=5242880
```

### 4️⃣ Ejecutar Servidor

**Modo Producción:**
```bash
npm start
```

**Modo Desarrollo (con auto-reload):**
```bash
npm run dev
```

La API estará disponible en: **http://localhost:3000**

---

## 📁 Estructura del Proyecto

```
backend/
├── config/
│   ├── database.js           # Pool de conexiones MySQL
│   └── [otras configuraciones]
│
├── controllers/
│   ├── usuariosController.js      # Lógica de autenticación y usuarios
│   ├── productosController.js     # Lógica de catálogo de productos
│   ├── ordenesController.js       # Lógica de órdenes y carrito
│   ├── tiendasController.js       # Lógica de tiendas y ubicaciones
│   └── promocionesController.js   # Lógica de promociones y descuentos
│
├── middleware/
│   ├── auth.js               # Autenticación JWT y roles
│   └── validation.js         # Validación de esquemas con Joi
│
├── routes/
│   ├── usuarios.js           # Rutas de usuarios
│   ├── productos.js          # Rutas de productos
│   ├── ordenes.js            # Rutas de órdenes
│   ├── tiendas.js            # Rutas de tiendas
│   └── promociones.js        # Rutas de promociones
│
├── server.js                 # Entrada principal
├── package.json              # Dependencias
├── .env                      # Variables de entorno
├── database.sql              # Schema MySQL
└── API_DOCUMENTATION.md      # Documentación completa de API
```

---

## 🔌 Endpoints Principales

### Autenticación
```
POST   /api/v1/usuarios/registro         # Crear cuenta
POST   /api/v1/usuarios/login            # Iniciar sesión
```

### Productos
```
GET    /api/v1/productos                 # Listar productos
GET    /api/v1/productos/:id             # Detalle de producto
GET    /api/v1/productos/populares       # Top 8 productos
GET    /api/v1/productos/categorias      # Listar categorías
GET    /api/v1/productos/buscar/:termino # Buscar productos
```

### Carrito
```
GET    /api/v1/ordenes/carrito           # Ver carrito
POST   /api/v1/ordenes/carrito           # Agregar producto
DELETE /api/v1/ordenes/carrito/:id       # Eliminar producto
```

### Órdenes
```
POST   /api/v1/ordenes                   # Crear orden
GET    /api/v1/ordenes                   # Mis órdenes
GET    /api/v1/ordenes/:id               # Detalle de orden
DELETE /api/v1/ordenes/:id               # Cancelar orden
```

### Tiendas
```
GET    /api/v1/tiendas                   # Todas las tiendas
GET    /api/v1/tiendas/:id               # Detalle de tienda
GET    /api/v1/tiendas/cercanas          # Tiendas cercanas
GET    /api/v1/tiendas/buscar/ciudad/:ciudad
```

### Promociones
```
GET    /api/v1/promociones               # Promociones activas
POST   /api/v1/promociones/validar-codigo # Validar código
GET    /api/v1/promociones/producto/:id  # Promos de producto
```

---

## 🔐 Autenticación y Roles

### Roles de Usuario
- **cliente**: Comprar productos, ver órdenes
- **admin**: Gestionar todo (productos, tiendas, promociones)
- **gerente**: Gestionar su tienda

### Token JWT
```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Validez:** 7 días

---

## 📊 Base de Datos

### Tablas Principales
- **usuarios**: Autenticación y perfil
- **productos**: Catálogo de productos
- **categorias**: Categorías de productos
- **tiendas**: Sucursales de Dairy Queen
- **ordenes**: Pedidos de clientes
- **orden_detalles**: Items de cada orden
- **carrito**: Carrito temporal de compra
- **promociones**: Códigos y descuentos
- **transacciones**: Historial de pagos

### Normalización
✅ **3FN** (Tercera Forma Normal) implementada

---

## 🛡️ Seguridad

✅ **Contraseñas**: Hasheadas con bcryptjs (salt=10)  
✅ **JWT**: Con expiración de 7 días  
✅ **CORS**: Configurado para dominios específicos  
✅ **SQL Injection**: Prevención con prepared statements  
✅ **Validación**: Todas las entradas validadas con Joi  

---

## 🧪 Pruebas

### Con cURL

```bash
# Registro
curl -X POST http://localhost:3000/api/v1/usuarios/registro \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Juan","email":"juan@example.com","contraseña":"Pass123!"}'

# Login
curl -X POST http://localhost:3000/api/v1/usuarios/login \
  -H "Content-Type: application/json" \
  -d '{"email":"juan@example.com","contraseña":"Pass123!"}'

# Obtener productos
curl -X GET http://localhost:3000/api/v1/productos
```

### Con Postman

1. Importar endpoints de `API_DOCUMENTATION.md`
2. Configurar ambiente con variables de `token`
3. Ejecutar requests

---

## 📈 Escalabilidad

### Próximos Pasos
- [ ] WebSocket para actualizaciones en tiempo real
- [ ] Rate limiting
- [ ] Caché con Redis
- [ ] Paginación avanzada
- [ ] Reportes y analytics
- [ ] Sistema de calificaciones
- [ ] Notificaciones por email

---

## 🐛 Troubleshooting

### Error: "ECONNREFUSED" en MySQL
```bash
# Verificar que MySQL está ejecutándose
mysql -u root -p

# Si no está iniciado en Linux/Mac:
brew services start mysql

# En Windows:
net start MySQL80  # (o versión instalada)
```

### Error: "JWT Malformed"
- Verificar que el token está en formato correcto
- Verificar que JWT_SECRET en .env coincide

### Error: "CORS Error"
- Verificar que el origin está en `CORS_ORIGIN` del .env
- Separar múltiples origins con comas

---

## 📚 Documentación Completa

Ver [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) para:
- Ejemplos detallados
- Códigos de error
- Flujos de negocio
- Casos de uso

---

## 🤝 Contribuir

1. Fork el proyecto
2. Crear rama (`git checkout -b feature/Nueva`)
3. Commit cambios (`git commit -am 'Agregar feature'`)
4. Push (`git push origin feature/Nueva`)
5. Pull Request

---

## 📄 Licencia

MIT © Wilbert

---

## ✨ Stack Tecnológico

- **Node.js** 14+
- **Express** 4.18
- **MySQL** 5.7+
- **JWT** para autenticación
- **Joi** para validación
- **bcryptjs** para hashing
- **CORS** para control de origen

---

**¡Hecho con ❤️ para Dairy Queen!**
