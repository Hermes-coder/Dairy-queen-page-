-- ═══════════════════════════════════════════════════════════════════════════════
-- DAIRY QUEEN - SCRIPT SQL NORMALIZADO (3FN)
-- ═══════════════════════════════════════════════════════════════════════════════
-- Base de datos normalizada para:
-- • Sistema de Usuarios (login/registro)
-- • Sistema de Órdenes (carrito, pedidos, historial)
-- • Multi-tiendas (múltiples sucursales)
-- • Sistema de Promociones (ofertas dinámicas)
-- • Productos & Categorías
-- • Testimonios
--
-- Creado: 26 de mayo de 2026
-- Base de datos: MySQL 5.7+
-- ═══════════════════════════════════════════════════════════════════════════════

-- ═══════════════════════════════════════════════════════════════════════════════
-- 1. CREAR BASE DE DATOS
-- ═══════════════════════════════════════════════════════════════════════════════
CREATE DATABASE IF NOT EXISTS dairy_queen;
USE dairy_queen;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 2. TABLA: USUARIOS
-- ═══════════════════════════════════════════════════════════════════════════════
CREATE TABLE usuarios (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  telefono VARCHAR(20),
  contraseña VARCHAR(255) NOT NULL, -- bcrypt hash
  rol ENUM('cliente', 'admin', 'gerente') DEFAULT 'cliente',
  direccion VARCHAR(255),
  ciudad VARCHAR(100),
  provincia VARCHAR(100),
  codigo_postal VARCHAR(10),
  foto_perfil VARCHAR(500),
  puntos_lealtad INT DEFAULT 0,
  activo BOOLEAN DEFAULT TRUE,
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ultimo_acceso TIMESTAMP,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  INDEX idx_email (email),
  INDEX idx_rol (rol),
  INDEX idx_activo (activo)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 3. TABLA: CATEGORÍAS
-- ═══════════════════════════════════════════════════════════════════════════════
CREATE TABLE categorias (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(100) NOT NULL UNIQUE,
  descripcion TEXT,
  icono VARCHAR(50), -- emoji o URL
  imagen_url VARCHAR(500),
  orden INT,
  activa BOOLEAN DEFAULT TRUE,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  INDEX idx_orden (orden),
  INDEX idx_activa (activa)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 4. TABLA: INGREDIENTES
-- ═══════════════════════════════════════════════════════════════════════════════
CREATE TABLE ingredientes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(100) NOT NULL UNIQUE,
  descripcion TEXT,
  alergenos VARCHAR(255), -- gluten, lactosa, nueces, etc
  precio_extra DECIMAL(10, 2) DEFAULT 0,
  disponible BOOLEAN DEFAULT TRUE,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  INDEX idx_nombre (nombre)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 5. TABLA: PRODUCTOS
-- ═══════════════════════════════════════════════════════════════════════════════
CREATE TABLE productos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(150) NOT NULL,
  descripcion TEXT,
  precio DECIMAL(10, 2) NOT NULL,
  categoria_id INT NOT NULL,
  imagen_url VARCHAR(500),
  calorias INT,
  tiempo_preparacion INT, -- en minutos
  disponible BOOLEAN DEFAULT TRUE,
  destacado BOOLEAN DEFAULT FALSE,
  popular BOOLEAN DEFAULT FALSE,
  cantidad_vendidas INT DEFAULT 0,
  calificacion_promedio DECIMAL(3, 2) DEFAULT 0,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (categoria_id) REFERENCES categorias(id),
  INDEX idx_categoria (categoria_id),
  INDEX idx_disponible (disponible),
  INDEX idx_destacado (destacado),
  INDEX idx_nombre (nombre)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 6. TABLA: PRODUCTO_INGREDIENTES
-- ═══════════════════════════════════════════════════════════════════════════════
CREATE TABLE producto_ingredientes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  producto_id INT NOT NULL,
  ingrediente_id INT NOT NULL,
  es_principal BOOLEAN DEFAULT FALSE,
  cantidad INT DEFAULT 1,
  unidad VARCHAR(50), -- ml, g, unidad, etc
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE KEY uk_producto_ingrediente (producto_id, ingrediente_id),
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE,
  FOREIGN KEY (ingrediente_id) REFERENCES ingredientes(id),
  INDEX idx_producto (producto_id)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 7. TABLA: TIENDAS
-- ═══════════════════════════════════════════════════════════════════════════════
CREATE TABLE tiendas (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(150) NOT NULL,
  direccion VARCHAR(255) NOT NULL,
  ciudad VARCHAR(100) NOT NULL,
  provincia VARCHAR(100),
  codigo_postal VARCHAR(10),
  telefono VARCHAR(20),
  email VARCHAR(100),
  horario_apertura TIME DEFAULT '10:00:00',
  horario_cierre TIME DEFAULT '23:00:00',
  latitud DECIMAL(10, 8),
  longitud DECIMAL(11, 8),
  foto_url VARCHAR(500),
  gerente_id INT,
  activa BOOLEAN DEFAULT TRUE,
  capacidad_delivery INT DEFAULT 50, -- km
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (gerente_id) REFERENCES usuarios(id),
  INDEX idx_ciudad (ciudad),
  INDEX idx_activa (activa)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 8. TABLA: PROMOCIONES
-- ═══════════════════════════════════════════════════════════════════════════════
CREATE TABLE promociones (
  id INT PRIMARY KEY AUTO_INCREMENT,
  titulo VARCHAR(150) NOT NULL,
  descripcion TEXT,
  tipo ENUM('porcentaje', 'cantidad_fija', '2x1', 'combo', 'envio_gratis') NOT NULL,
  valor DECIMAL(10, 2), -- porcentaje o cantidad
  producto_id INT,
  categoria_id INT,
  tienda_id INT,
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE NOT NULL,
  cantidad_usos_maxima INT,
  cantidad_usos_actual INT DEFAULT 0,
  activa BOOLEAN DEFAULT TRUE,
  requiere_codigo BOOLEAN DEFAULT FALSE,
  codigo_promocional VARCHAR(50) UNIQUE,
  min_compra DECIMAL(10, 2) DEFAULT 0,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (producto_id) REFERENCES productos(id),
  FOREIGN KEY (categoria_id) REFERENCES categorias(id),
  FOREIGN KEY (tienda_id) REFERENCES tiendas(id),
  INDEX idx_fecha_inicio (fecha_inicio),
  INDEX idx_fecha_fin (fecha_fin),
  INDEX idx_activa (activa),
  INDEX idx_codigo (codigo_promocional)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 9. TABLA: ÓRDENES (PEDIDOS)
-- ═══════════════════════════════════════════════════════════════════════════════
CREATE TABLE ordenes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  numero_orden VARCHAR(50) UNIQUE NOT NULL,
  usuario_id INT NOT NULL,
  tienda_id INT NOT NULL,
  subtotal DECIMAL(10, 2) NOT NULL,
  impuestos DECIMAL(10, 2) DEFAULT 0,
  descuento DECIMAL(10, 2) DEFAULT 0,
  costo_envio DECIMAL(10, 2) DEFAULT 0,
  total DECIMAL(10, 2) NOT NULL,
  estado ENUM('pendiente', 'confirmada', 'preparando', 'lista', 'en_ruta', 'entregada', 'cancelada') DEFAULT 'pendiente',
  tipo_entrega ENUM('recoger', 'delivery') NOT NULL,
  direccion_entrega VARCHAR(255),
  instrucciones_especiales TEXT,
  metodo_pago ENUM('efectivo', 'tarjeta', 'digital') DEFAULT 'efectivo',
  fecha_entrega_estimada DATETIME,
  fecha_entrega_real DATETIME,
  calificacion INT, -- 1-5
  comentario_cliente TEXT,
  promedio_tiempo_entrega INT, -- minutos
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  FOREIGN KEY (tienda_id) REFERENCES tiendas(id),
  INDEX idx_usuario (usuario_id),
  INDEX idx_estado (estado),
  INDEX idx_numero (numero_orden),
  INDEX idx_fecha (creado_en)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 10. TABLA: ORDEN_DETALLES
-- ═══════════════════════════════════════════════════════════════════════════════
CREATE TABLE orden_detalles (
  id INT PRIMARY KEY AUTO_INCREMENT,
  orden_id INT NOT NULL,
  producto_id INT NOT NULL,
  cantidad INT NOT NULL DEFAULT 1,
  precio_unitario DECIMAL(10, 2) NOT NULL,
  subtotal DECIMAL(10, 2) NOT NULL,
  instrucciones_especiales TEXT,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (orden_id) REFERENCES ordenes(id) ON DELETE CASCADE,
  FOREIGN KEY (producto_id) REFERENCES productos(id),
  INDEX idx_orden (orden_id)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 11. TABLA: CARRITO
-- ═══════════════════════════════════════════════════════════════════════════════
CREATE TABLE carrito (
  id INT PRIMARY KEY AUTO_INCREMENT,
  usuario_id INT NOT NULL,
  producto_id INT NOT NULL,
  cantidad INT NOT NULL DEFAULT 1,
  instrucciones TEXT,
  fecha_agregado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  UNIQUE KEY uk_usuario_producto (usuario_id, producto_id),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (producto_id) REFERENCES productos(id),
  INDEX idx_usuario (usuario_id)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 12. TABLA: TESTIMONIOS
-- ═══════════════════════════════════════════════════════════════════════════════
CREATE TABLE testimonios (
  id INT PRIMARY KEY AUTO_INCREMENT,
  usuario_id INT,
  nombre_anonimo VARCHAR(100),
  ciudad VARCHAR(100),
  calificacion INT NOT NULL CHECK (calificacion BETWEEN 1 AND 5),
  comentario TEXT NOT NULL,
  foto_perfil_anonimo VARCHAR(500),
  aprobado BOOLEAN DEFAULT FALSE,
  fecha_creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  INDEX idx_aprobado (aprobado),
  INDEX idx_calificacion (calificacion)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 13. TABLA: FAVORITOS
-- ═══════════════════════════════════════════════════════════════════════════════
CREATE TABLE favoritos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  usuario_id INT NOT NULL,
  producto_id INT NOT NULL,
  fecha_agregado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE KEY uk_usuario_favorito (usuario_id, producto_id),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (producto_id) REFERENCES productos(id),
  INDEX idx_usuario (usuario_id)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 14. TABLA: HISTORIAL_COMPRAS
-- ═══════════════════════════════════════════════════════════════════════════════
CREATE TABLE historial_compras (
  id INT PRIMARY KEY AUTO_INCREMENT,
  usuario_id INT NOT NULL,
  orden_id INT NOT NULL,
  accion VARCHAR(100), -- creado, confirmado, pagado, entregado, etc
  detalles JSON,
  fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  FOREIGN KEY (orden_id) REFERENCES ordenes(id),
  INDEX idx_usuario (usuario_id),
  INDEX idx_orden (orden_id)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 15. TABLA: TRANSACCIONES (Pagos)
-- ═══════════════════════════════════════════════════════════════════════════════
CREATE TABLE transacciones (
  id INT PRIMARY KEY AUTO_INCREMENT,
  orden_id INT NOT NULL,
  usuario_id INT NOT NULL,
  monto DECIMAL(10, 2) NOT NULL,
  metodo_pago VARCHAR(50),
  estado ENUM('pendiente', 'completada', 'rechazada', 'reembolsada') DEFAULT 'pendiente',
  referencia_transaccion VARCHAR(255),
  fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (orden_id) REFERENCES ordenes(id),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  INDEX idx_estado (estado)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- INSERTS DE DATOS DE PRUEBA
-- ═══════════════════════════════════════════════════════════════════════════════

-- Categorías
INSERT INTO categorias (nombre, descripcion, icono, orden) VALUES
('Blizzards', 'Nuestros helados revueltos únicos', '🍦', 1),
('Hamburguesas', 'Deliciosas hamburguesas a la parrilla', '🍔', 2),
('Helados', 'Helados y postres fríos', '🍨', 3),
('Bebidas', 'Bebidas frías y calientes', '🥤', 4),
('Postres', 'Postres y dulces especiales', '🎂', 5),
('Combos', 'Paquetes especiales para compartir', '🛍️', 6);

-- Ingredientes básicos
INSERT INTO ingredientes (nombre, descripcion, alergenos, precio_extra) VALUES
('Oreo', 'Galletas Oreo trituradas', 'gluten, lactosa', 0),
('Mango', 'Pulpa de mango natural', '', 0),
('Habanero', 'Salsa de chile habanero picante', '', 0.50),
('Caramelo', 'Salsa de caramelo dulce', 'lactosa', 0),
('Crema Batida', 'Crema batida fresca', 'lactosa', 0.50),
('Chocolate', 'Chocolate derretido', 'gluten, nueces', 0.25),
('Fresa', 'Puré de fresa natural', '', 0),
('Vainilla', 'Extracto de vainilla puro', '', 0);

-- Tiendas (Multi-tienda)
INSERT INTO tiendas (nombre, direccion, ciudad, provincia, codigo_postal, telefono, email, latitud, longitud) VALUES
('Dairy Queen Centro', 'Avenida Principal 123', 'CDMX', 'Ciudad de México', '06500', '+55-1234-5678', 'centro@dairyqueen.mx', 19.4326, -99.1332),
('Dairy Queen Norte', 'Paseo de los Tristes 456', 'CDMX', 'Ciudad de México', '11560', '+55-8765-4321', 'norte@dairyqueen.mx', 19.5200, -99.1450),
('Dairy Queen Guadalajara', 'Calle Morelos 789', 'Guadalajara', 'Jalisco', '44100', '+33-5555-5555', 'guadalajara@dairyqueen.mx', 20.6623, -103.3895);

-- Promociones activas
INSERT INTO promociones (titulo, descripcion, tipo, valor, categoria_id, fecha_inicio, fecha_fin, activa, codigo_promocional, min_compra) VALUES
('2x1 en Blizzards los martes', 'Compra dos Blizzards y paga uno. Válido toda la semana en tiendas participantes.', '2x1', 0, 1, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 30 DAY), TRUE, 'BLIZZARD2X1', 100.00),
('30% descuento en Bebidas', 'Descuento especial en todas las bebidas hasta fin de mes.', 'porcentaje', 30, 4, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 15 DAY), TRUE, 'BEBIDAS30', 50.00),
('Envío gratis en órdenes mayores a $200', 'Recibe delivery gratis en tus pedidos mayores a $200.', 'envio_gratis', 0, NULL, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 60 DAY), TRUE, 'ENVIOGRATIS200', 200.00);

-- Admin de ejemplo
INSERT INTO usuarios (nombre, email, telefono, contraseña, rol, ciudad) VALUES
('Admin DQ', 'admin@dairyqueen.mx', '+55-0000-0000', '$2b$10$Your.Hashed.Password.Here', 'admin', 'CDMX');

-- ═══════════════════════════════════════════════════════════════════════════════
-- VISTAS ÚTILES
-- ═══════════════════════════════════════════════════════════════════════════════

-- Vista: Órdenes con detalles
CREATE VIEW v_ordenes_con_detalles AS
SELECT 
  o.id, o.numero_orden, o.estado, o.total,
  u.nombre as cliente, t.nombre as tienda,
  COUNT(od.id) as cantidad_items, o.creado_en
FROM ordenes o
JOIN usuarios u ON o.usuario_id = u.id
JOIN tiendas t ON o.tienda_id = t.id
LEFT JOIN orden_detalles od ON o.id = od.orden_id
GROUP BY o.id;

-- Vista: Productos populares
CREATE VIEW v_productos_populares AS
SELECT 
  p.id, p.nombre, p.precio, c.nombre as categoria,
  p.cantidad_vendidas, p.calificacion_promedio
FROM productos p
JOIN categorias c ON p.categoria_id = c.id
WHERE p.disponible = TRUE
ORDER BY p.cantidad_vendidas DESC, p.calificacion_promedio DESC;

-- ═══════════════════════════════════════════════════════════════════════════════
-- FIN DEL SCRIPT
-- ═══════════════════════════════════════════════════════════════════════════════
