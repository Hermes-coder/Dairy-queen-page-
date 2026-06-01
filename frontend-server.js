/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * SERVIDOR FRONTEND - DAIRY QUEEN
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * Sirve los archivos del frontend en http://localhost:8000
 * Ejecutar con: node frontend-server.js
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8000;
const FRONTEND_DIR = path.join(__dirname, 'frontend');

/**
 * Tipos MIME comunes
 */
const mimeTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

/**
 * Crea el servidor HTTP
 */
const server = http.createServer((req, res) => {
  // Permitir CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Ruta por defecto
  let filePath = path.join(FRONTEND_DIR, req.url === '/' ? 'index.html' : req.url);

  // Obtener extensión del archivo
  const ext = path.extname(filePath).toLowerCase();
  const mimeType = mimeTypes[ext] || 'text/plain';

  // Leer y servir el archivo
  fs.readFile(filePath, (err, content) => {
    if (err) {
      // Si no se encuentra, servir index.html (SPA routing)
      if (err.code === 'ENOENT') {
        fs.readFile(path.join(FRONTEND_DIR, 'index.html'), (err2, content2) => {
          if (err2) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('404 - Archivo no encontrado');
          } else {
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(content2);
          }
        });
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('500 - Error del servidor');
      }
    } else {
      res.writeHead(200, { 'Content-Type': mimeType });
      res.end(content);
    }
  });
});

/**
 * Inicia el servidor
 */
server.listen(PORT, () => {
  console.log('');
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║         🍦 DAIRY QUEEN FRONTEND - SERVIDOR 🍦            ║');
  console.log('╠═══════════════════════════════════════════════════════════╣');
  console.log(`║ 🌐 Servidor ejecutándose en: http://localhost:${PORT}        ║`);
  console.log('║ 📁 Sirviendo archivos desde: ./frontend                   ║');
  console.log('║ 🔗 Backend en: http://localhost:3000                      ║');
  console.log('╠═══════════════════════════════════════════════════════════╣');
  console.log('║ Presiona Ctrl+C para detener                              ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log('');
});
