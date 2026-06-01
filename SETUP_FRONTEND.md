```
# 🍦 GUÍA DE EJECUCIÓN - FRONTEND + BACKEND DAIRY QUEEN

## 📋 Resumen
Has completado la integración frontend-backend. Aquí está cómo ejecutar todo.

---

## 🚀 PASO 1: Preparar los archivos (UNA SOLA VEZ)

### Opción A: Usar comandos
```bash
cd /home/hermes/Descargas/proyecto\ wilbert/Dairy-Queen

# Crear carpeta frontend
mkdir -p frontend

# Mover archivos
mv index.html frontend/
mv script.js frontend/
mv styles.css frontend/
mv api-client.js frontend/
```

### Opción B: Usar la interfaz gráfica
1. Crea una carpeta llamada `frontend` en `Dairy-Queen/`
2. Mueve `index.html`, `script.js`, `styles.css` y `api-client.js` a esa carpeta

---

## ⚙️ PASO 2: Ejecutar BACKEND (Primera Terminal)

```bash
cd /home/hermes/Descargas/proyecto\ wilbert/Dairy-Queen/backend

# Ejecutar el servidor Node.js
node server.js
```

**Deberías ver:**
```
🍦 DAIRY QUEEN - SERVIDOR BACKEND 🍦
✅ Conexión a MySQL exitosa
✅ Servidor ejecutándose en: http://localhost:3000
```

**Mantén esta terminal abierta.**

---

## 🖥️ PASO 3: Ejecutar FRONTEND (Segunda Terminal)

**ABRE UNA NUEVA TERMINAL** (no cierres la anterior)

```bash
cd /home/hermes/Descargas/proyecto\ wilbert/Dairy-Queen

# Ejecutar el servidor frontend
node frontend-server.js
```

**Deberías ver:**
```
╔═══════════════════════════════════════════════════════════╗
║         🍦 DAIRY QUEEN FRONTEND - SERVIDOR 🍦            ║
╠═══════════════════════════════════════════════════════════╣
║ 🌐 Servidor ejecutándose en: http://localhost:8000        ║
║ 📁 Sirviendo archivos desde: ./frontend                   ║
║ 🔗 Backend en: http://localhost:3000                      ║
```

**Mantén esta terminal abierta.**

---

## 🌐 PASO 4: Abrir en Navegador

Abre tu navegador web en:

```
http://localhost:8000
```

**Deberías ver:**
- ✅ La página Dairy Queen cargada
- ✅ Productos cargados desde la base de datos (14 productos)
- ✅ Tiendas cargadas desde la API (3 tiendas)
- ✅ Promociones cargadas desde la API (3 promociones)

---

## ✅ Verificar que funciona

### En la Consola del Navegador (F12)

Abre DevTools (presiona F12 o Ctrl+Shift+I) y ve a la pestaña "Console". Deberías ver:

```
✓ ScrollReveal iniciado con X elementos
✓ TabInteraction iniciado con 6 tabs
🍦 Inicializando Dairy Queen Frontend...
✓ 14 productos cargados
✓ 3 tiendas cargadas
✓ 3 promociones cargadas
✓ Frontend inicializado correctamente
```

### Prueba de Funcionalidad

1. **Productos**: Deberías ver un grid con los 14 productos
2. **Tiendas**: Deberías ver las 3 tiendas con sus ubicaciones
3. **Promociones**: Deberías ver las 3 promociones activas
4. **Botones**: Los botones "Agregar al carrito" debería funcionar

---

## 🐛 Solución de Problemas

### Error: `Cannot find module 'express'`
```bash
cd backend
npm install
```

### Error: CORS blocked
- Verifica que el backend esté en `http://localhost:3000`
- Verifica que el frontend esté en `http://localhost:8000`
- Ambos deben estar corriendo

### Error: `listen EADDRINUSE :::3000`
El puerto 3000 ya está en uso. Mata el proceso:

```bash
# En macOS/Linux
lsof -i :3000
kill -9 <PID>

# O simplemente cambia el puerto en server.js
```

### Error: `Connection Refused`
- Verifica que MySQL esté corriendo
- Verifica que la base de datos `dairy_queen` existe
- Verifica las credenciales en `.env`

---

## 📱 Características Disponibles

### APIs Implementadas:
✅ Obtener productos: `GET /api/v1/productos`
✅ Obtener tiendas: `GET /api/v1/tiendas`
✅ Obtener promociones: `GET /api/v1/promociones`
✅ Agregar al carrito: `POST /api/v1/ordenes/carrito`
✅ Crear usuario: `POST /api/v1/usuarios/registro`
✅ Login: `POST /api/v1/usuarios/login`

### Frontend:
✅ Carga dinámica de productos
✅ Carga dinámica de tiendas
✅ Carga dinámica de promociones
✅ Sistema de carrito (estructura lista)
✅ Animaciones y efectos visuales

---

## 📚 Estructura de Archivos

```
Dairy-Queen/
├── backend/
│   ├── server.js              ← Ejecutar: node server.js
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── config/
│   ├── database.sql
│   ├── package.json
│   └── .env
│
├── frontend/                  ← (Recién creada)
│   ├── index.html            ← Página principal
│   ├── styles.css            ← Estilos
│   ├── script.js             ← Animaciones
│   └── api-client.js         ← Conexión con backend
│
├── frontend-server.js        ← Ejecutar: node frontend-server.js
└── README.md
```

---

## 🎯 Próximos Pasos

1. Implementar carrito funcional (agregar/eliminar/total)
2. Implementar login de usuarios
3. Implementar checkout y pago
4. Agregar filtros de categorías
5. Implementar búsqueda de productos

---

## 💡 Notas Importantes

- **Backend**: Puerto 3000, MySQL, Node.js
- **Frontend**: Puerto 8000, HTML/CSS/JavaScript
- **Base de datos**: `dairy_queen`, usuario `root`, sin contraseña (o la que hayas configurado)
- **Ambos servidores deben estar ejecutándose simultáneamente**

---

## 🆘 Necesitas Ayuda?

Si algo no funciona:
1. Verifica los archivos log en la consola
2. Abre DevTools en el navegador (F12)
3. Verifica que ambos servidores estén corriendo
4. Verifica que MySQL esté corriendo
5. Limpia el caché del navegador (Ctrl+Shift+Delete)

---

**¡Listo! 🎉 Tu aplicación Dairy Queen está conectada y funcionando.**
```
