/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * API CLIENT - CONEXIÓN CON BACKEND DAIRY QUEEN
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * Este módulo maneja todas las llamadas HTTP al backend Node.js
 * Ejecutar después de cargar el HTML
 */

'use strict';

/**
 * Cliente API para comunicación con el backend
 */
const DairyQueenAPI = (() => {
  // Configuración
  const API_URL = 'http://localhost:3000/api/v1';
  let authToken = localStorage.getItem('dq_token') || null;

  /**
   * Realiza una petición HTTP genérica
   */
  async function request(endpoint, options = {}) {
    const url = `${API_URL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }

    try {
      const response = await fetch(url, {
        method: options.method || 'GET',
        headers,
        body: options.body ? JSON.stringify(options.body) : undefined
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error en la solicitud');
      }

      return data;
    } catch (error) {
      console.error(`Error en ${endpoint}:`, error);
      throw error;
    }
  }

  /**
   * USUARIOS
   */
  const usuarios = {
    registrar: (userData) => request('/usuarios/registro', {
      method: 'POST',
      body: userData
    }),

    login: (email, contraseña) => request('/usuarios/login', {
      method: 'POST',
      body: { email, contraseña }
    }),

    getPerfil: () => request('/usuarios/perfil'),

    actualizarPerfil: (datos) => request('/usuarios/perfil', {
      method: 'PUT',
      body: datos
    }),

    getHistorial: () => request('/usuarios/historial-compras')
  };

  /**
   * PRODUCTOS
   */
  const productos = {
    getAll: (filters = {}) => {
      let url = '/productos';
      if (filters.categoria_id) url += `?categoria_id=${filters.categoria_id}`;
      return request(url);
    },

    getById: (id) => request(`/productos/${id}`),

    getPopulares: () => request('/productos/populares'),

    buscar: (termino) => request(`/productos/buscar/${termino}`),

    getCategorias: () => request('/productos/categorias'),

    getIngredientes: () => request('/productos/lista/ingredientes')
  };

  /**
   * CARRITO
   */
  const carrito = {
    obtener: () => request('/ordenes/carrito'),

    agregar: (producto_id, cantidad, instrucciones = '') => request('/ordenes/carrito', {
      method: 'POST',
      body: { producto_id, cantidad, instrucciones }
    }),

    eliminar: (carritoItemId) => request(`/ordenes/carrito/${carritoItemId}`, {
      method: 'DELETE'
    }),

    limpiar: () => request('/ordenes/carrito', {
      method: 'DELETE'
    })
  };

  /**
   * ÓRDENES
   */
  const ordenes = {
    crear: (ordenData) => request('/ordenes', {
      method: 'POST',
      body: ordenData
    }),

    obtenerMias: () => request('/ordenes'),

    getById: (ordenId) => request(`/ordenes/${ordenId}`),

    cancelar: (ordenId) => request(`/ordenes/${ordenId}`, {
      method: 'DELETE'
    })
  };

  /**
   * TIENDAS
   */
  const tiendas = {
    getAll: () => request('/tiendas'),

    getById: (id) => request(`/tiendas/${id}`),

    getCercanas: (latitud, longitud, distancia = 5) => 
      request(`/tiendas/cercanas?latitud=${latitud}&longitud=${longitud}&distancia=${distancia}`),

    buscarPorCiudad: (ciudad) => request(`/tiendas/buscar/ciudad/${encodeURIComponent(ciudad)}`)
  };

  /**
   * PROMOCIONES
   */
  const promociones = {
    getAll: () => request('/promociones'),

    getById: (id) => request(`/promociones/${id}`),

    validarCodigo: (codigo, monto) => request('/promociones/validar-codigo', {
      method: 'POST',
      body: { codigo, monto_orden: monto }
    }),

    getDelProducto: (productoId) => request(`/promociones/producto/${productoId}`)
  };

  /**
   * Manejo de autenticación
   */
  const auth = {
    setToken: (token) => {
      authToken = token;
      localStorage.setItem('dq_token', token);
    },

    getToken: () => authToken,

    logout: () => {
      authToken = null;
      localStorage.removeItem('dq_token');
    },

    isLogged: () => !!authToken
  };

  /**
   * Carga productos en el HTML
   */
  function buildFallbackImage(label = 'Sin imagen') {
    const safeLabel = String(label)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#C8102E" />
            <stop offset="100%" stop-color="#F5A623" />
          </linearGradient>
        </defs>
        <rect width="300" height="200" rx="24" fill="url(#g)" />
        <circle cx="240" cy="50" r="28" fill="rgba(255,255,255,0.18)" />
        <circle cx="60" cy="150" r="42" fill="rgba(255,255,255,0.12)" />
        <text x="150" y="98" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="700" fill="#ffffff">DQ</text>
        <text x="150" y="128" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="#ffffff">${safeLabel}</text>
      </svg>
    `)}`;
  }

  async function cargarProductos() {
    try {
      const response = await productos.getAll();
      const productosContainer = document.getElementById('productosContainer');

      if (!productosContainer || !response.data) return;

      productosContainer.innerHTML = response.data.map(producto => `
        <div class="producto-card reveal">
          <div class="producto-imagen">
            <img src="${producto.imagen_url || buildFallbackImage(producto.nombre)}" 
                 alt="${producto.nombre}">
          </div>
          <div class="producto-info">
            <h3>${producto.nombre}</h3>
            <p>${producto.descripcion}</p>
            <div class="producto-footer">
              <span class="precio">$${parseFloat(producto.precio).toFixed(2)}</span>
              <button class="btn-agregar" onclick="DairyQueenAPI.carrito.agregar(${producto.id}, 1)">
                Agregar
              </button>
            </div>
          </div>
        </div>
      `).join('');

      console.log(`✓ ${response.data.length} productos cargados`);
    } catch (error) {
      console.error('Error cargando productos:', error);
    }
  }

  /**
   * Carga tiendas en el HTML
   */
  async function cargarTiendas() {
    try {
      const response = await tiendas.getAll();
      const tiendasContainer = document.getElementById('tiendasContainer');

      if (!tiendasContainer || !response.data) return;

      tiendasContainer.innerHTML = response.data.map(tienda => `
        <div class="tienda-card reveal">
          <h3>${tienda.nombre}</h3>
          <p><strong>Ubicación:</strong> ${tienda.ciudad}, ${tienda.provincia}</p>
          <p><strong>Dirección:</strong> ${tienda.direccion}</p>
          <p><strong>Teléfono:</strong> ${tienda.telefono}</p>
          <p><strong>Horario:</strong> ${tienda.horario_apertura} - ${tienda.horario_cierre}</p>
          <button class="btn" onclick="DairyQueenAPI.mostrarUbicacion(${tienda.latitud}, ${tienda.longitud})">
            Ver en mapa
          </button>
        </div>
      `).join('');

      console.log(`✓ ${response.data.length} tiendas cargadas`);
    } catch (error) {
      console.error('Error cargando tiendas:', error);
    }
  }

  /**
   * Carga promociones en el HTML
   */
  async function cargarPromociones() {
    try {
      const response = await promociones.getAll();
      const promocionesContainer = document.getElementById('promocionesContainer');

      if (!promocionesContainer || !response.data) return;

      promocionesContainer.innerHTML = response.data.map(promo => `
        <div class="promo-card reveal">
          <h3>${promo.titulo}</h3>
          <p>${promo.descripcion}</p>
          <p><strong>Tipo:</strong> ${promo.tipo}</p>
          ${promo.codigo_promocional ? `<p><strong>Código:</strong> ${promo.codigo_promocional}</p>` : ''}
          <p><strong>Válido hasta:</strong> ${new Date(promo.fecha_fin).toLocaleDateString()}</p>
        </div>
      `).join('');

      console.log(`✓ ${response.data.length} promociones cargadas`);
    } catch (error) {
      console.error('Error cargando promociones:', error);
    }
  }

  /**
   * Inicializar datos al cargar la página
   */
  async function inicializar() {
    console.log('🍦 Inicializando Dairy Queen Frontend...');
    
    try {
      await cargarProductos();
      await cargarTiendas();
      await cargarPromociones();
      console.log('✓ Frontend inicializado correctamente');
    } catch (error) {
      console.error('Error inicializando frontend:', error);
    }
  }

  // API pública
  return {
    // Módulos
    usuarios,
    productos,
    carrito,
    ordenes,
    tiendas,
    promociones,
    auth,
    
    // Métodos de carga
    cargarProductos,
    cargarTiendas,
    cargarPromociones,
    inicializar,
    
    // Utilidades
    API_URL
  };
})();

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => DairyQueenAPI.inicializar());
} else {
  DairyQueenAPI.inicializar();
}
