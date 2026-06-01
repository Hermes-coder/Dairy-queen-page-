/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * VERIFICADOR DE SETUP - Dairy Queen API
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * Ejecutar con: node setup-check.js
 * Verifica que todo está configurado correctamente antes de iniciar el servidor
 */

const fs = require('fs');
const path = require('path');

console.log('\n');
console.log('╔═══════════════════════════════════════════════════════════╗');
console.log('║      🍦 DAIRY QUEEN API - VERIFICADOR DE SETUP 🍦        ║');
console.log('╚═══════════════════════════════════════════════════════════╝\n');

let todoBien = true;

// ═══════════════════════════════════════════════════════════════════════════════
// 1. Verificar archivos requeridos
// ═══════════════════════════════════════════════════════════════════════════════

console.log('📋 Verificando archivos...\n');

const archivosRequeridos = [
  'server.js',
  'package.json',
  '.env',
  'config/database.js',
  'middleware/auth.js',
  'middleware/validation.js',
  'controllers/usuariosController.js',
  'controllers/productosController.js',
  'controllers/ordenesController.js',
  'controllers/tiendasController.js',
  'controllers/promocionesController.js',
  'routes/usuarios.js',
  'routes/productos.js',
  'routes/ordenes.js',
  'routes/tiendas.js',
  'routes/promociones.js'
];

archivosRequeridos.forEach(archivo => {
  const ruta = path.join(__dirname, archivo);
  if (fs.existsSync(ruta)) {
    console.log(`✅ ${archivo}`);
  } else {
    console.log(`❌ ${archivo} - NO ENCONTRADO`);
    todoBien = false;
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// 2. Verificar variables de entorno
// ═══════════════════════════════════════════════════════════════════════════════

console.log('\n🔧 Verificando variables de entorno...\n');

require('dotenv').config();

const variablesRequeridas = [
  'PORT',
  'DB_HOST',
  'DB_USER',
  'DB_DATABASE',
  'JWT_SECRET',
  'JWT_EXPIRE'
];

variablesRequeridas.forEach(variable => {
  if (process.env[variable]) {
    const valor = variable.includes('PASSWORD') || variable.includes('SECRET') 
      ? '***' 
      : process.env[variable];
    console.log(`✅ ${variable} = ${valor}`);
  } else {
    console.log(`❌ ${variable} - NO CONFIGURADA`);
    todoBien = false;
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// 3. Verificar dependencias de Node.js
// ═══════════════════════════════════════════════════════════════════════════════

console.log('\n📦 Verificando dependencias...\n');

const dependenciasRequeridas = [
  'express',
  'mysql2',
  'dotenv',
  'bcryptjs',
  'jsonwebtoken',
  'cors',
  'joi'
];

dependenciasRequeridas.forEach(dep => {
  try {
    require.resolve(dep);
    console.log(`✅ ${dep}`);
  } catch (e) {
    console.log(`❌ ${dep} - NO INSTALADA`);
    todoBien = false;
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// 4. Verificar estructura de carpetas
// ═══════════════════════════════════════════════════════════════════════════════

console.log('\n📁 Verificando carpetas...\n');

const carpetasRequeridas = [
  'config',
  'controllers',
  'middleware',
  'routes'
];

carpetasRequeridas.forEach(carpeta => {
  const ruta = path.join(__dirname, carpeta);
  if (fs.existsSync(ruta) && fs.statSync(ruta).isDirectory()) {
    console.log(`✅ ${carpeta}/`);
  } else {
    console.log(`❌ ${carpeta}/ - NO EXISTE`);
    todoBien = false;
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// 5. Intento de conexión a base de datos
// ═══════════════════════════════════════════════════════════════════════════════

console.log('\n🗄️  Verificando conexión a base de datos...\n');

try {
  const db = require('./config/database');
  console.log(`✅ Módulo de base de datos cargado`);
  console.log(`   - Host: ${process.env.DB_HOST}`);
  console.log(`   - Base de datos: ${process.env.DB_DATABASE}`);
  console.log(`   - Usuario: ${process.env.DB_USER}`);
} catch (error) {
  console.log(`❌ Error al cargar módulo de base de datos`);
  console.log(`   Error: ${error.message}`);
  todoBien = false;
}

// ═══════════════════════════════════════════════════════════════════════════════
// RESULTADO FINAL
// ═══════════════════════════════════════════════════════════════════════════════

console.log('\n' + '═'.repeat(61));

if (todoBien) {
  console.log('\n✨ ¡SETUP VERIFICADO EXITOSAMENTE! ✨\n');
  console.log('🚀 Puedes iniciar el servidor con:\n');
  console.log('   npm start          (modo producción)');
  console.log('   npm run dev        (modo desarrollo)\n');
  process.exit(0);
} else {
  console.log('\n⚠️  PROBLEMAS DETECTADOS\n');
  console.log('❌ Por favor, corrige los errores anteriores antes de iniciar.\n');
  console.log('📝 Checklist:\n');
  console.log('  1. Verifica que MySQL está corriendo');
  console.log('  2. Ejecuta: npm install');
  console.log('  3. Copia .env.example a .env');
  console.log('  4. Actualiza las variables en .env');
  console.log('  5. Ejecuta: mysql -u root < database.sql\n');
  process.exit(1);
}
