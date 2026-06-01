#!/bin/bash
# Script para preparar frontend automaticamente

set -e  # Exit on error

DAIRY_QUEEN_DIR="/home/hermes/Descargas/proyecto wilbert/Dairy-Queen"

echo "🍦 Preparando Dairy Queen Frontend..."
echo ""

# Cambiar a directorio
cd "$DAIRY_QUEEN_DIR"

# Crear carpeta frontend
echo "📁 Creando carpeta frontend..."
mkdir -p frontend

# Mover archivos
echo "📦 Moviendo archivos a frontend/"
mv -f index.html frontend/ 2>/dev/null || echo "   ℹ️  index.html ya está en frontend o no existe"
mv -f script.js frontend/ 2>/dev/null || echo "   ℹ️  script.js ya está en frontend o no existe"
mv -f styles.css frontend/ 2>/dev/null || echo "   ℹ️  styles.css ya está en frontend o no existe"
mv -f api-client.js frontend/ 2>/dev/null || echo "   ℹ️  api-client.js ya está en frontend o no existe"

echo ""
echo "✅ Frontend preparado exitosamente!"
echo ""
echo "Próximos pasos:"
echo "1. Abre Terminal 1: cd backend && node server.js"
echo "2. Abre Terminal 2: node frontend-server.js"
echo "3. Abre tu navegador en: http://localhost:8000"
echo ""
