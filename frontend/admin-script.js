/**
 * ═══════════════════════════════════════════════════════════════════
 * PANEL ADMINISTRADOR - SCRIPT PRINCIPAL
 * ═══════════════════════════════════════════════════════════════════
 */

'use strict';

const API_BASE = 'http://localhost:3000/api/v1';

// ═══════════════════════════════════════════════════════════════════
// FUNCIONES GLOBALES
// ═══════════════════════════════════════════════════════════════════

function switchImageTab(tab) {
  document.querySelectorAll('.image-tab').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
  
  document.getElementById(`image-${tab}-tab`).classList.add('active');
  event.target.classList.add('active');
}

function openModal(modalId) {
  document.getElementById(modalId).classList.add('show');
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove('show');
}

// ═══════════════════════════════════════════════════════════════════
// MÓDULO: AUTENTICACIÓN
// ═══════════════════════════════════════════════════════════════════

const AuthAdmin = (() => {
  function getToken() {
    return localStorage.getItem('dq_token');
  }

  function getUser() {
    const user = localStorage.getItem('dq_user');
    return user ? JSON.parse(user) : null;
  }

  function verificarAutenticacion() {
    const user = getUser();
    const token = getToken();

    if (!user || !token) {
      window.location.href = 'index.html';
      return false;
    }

    const role = user.rol || user.role;
    if (role !== 'admin') {
      alert('Acceso denegado: solo administradores');
      window.location.href = 'index.html';
      return false;
    }

    return true;
  }

  function logout() {
    localStorage.removeItem('dq_token');
    localStorage.removeItem('dq_user');
    window.location.href = 'index.html';
  }

  return { getToken, getUser, verificarAutenticacion, logout };
})();

// ═══════════════════════════════════════════════════════════════════
// MÓDULO: PRODUCTOS
// ═══════════════════════════════════════════════════════════════════

const ProductManager = (() => {
  let productos = [];
  let categorias = [];

  async function cargarProductos() {
    try {
      const token = AuthAdmin.getToken();
      const response = await fetch(`${API_BASE}/productos?disponible=true`, {
        cache: 'no-store',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (data.success) {
        productos = data.data;
        mostrarProductos(productos);
        actualizarEstadisticas();
      }
    } catch (error) {
      console.error('Error cargando productos:', error);
      alert('Error al cargar productos');
    }
  }

  async function cargarCategorias() {
    try {
      const response = await fetch(`${API_BASE}/productos/categorias`);
      const data = await response.json();

      if (data.success) {
        categorias = data.data;
        llenarSelectCategorias();
      }
    } catch (error) {
      console.error('Error cargando categorías:', error);
    }
  }

  function mostrarProductos(lista) {
    const container = document.getElementById('productsList');
    container.innerHTML = '';

    if (lista.length === 0) {
      container.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #999;">No hay productos</p>';
      return;
    }

    lista.forEach(producto => {
      const card = document.createElement('div');
      card.className = 'product-card';
      const imagenUrl = producto.imagen_url || buildFallbackImage(producto.nombre || 'Sin imagen');
      
      card.innerHTML = `
        <div class="product-card-image">
          <img src="${imagenUrl}" alt="${producto.nombre}" loading="lazy">
        </div>
        <div class="product-card-content">
          <h3>${producto.nombre}</h3>
          <p class="desc">${producto.descripcion}</p>
          <div class="product-meta">
            <span class="price">$${parseFloat(producto.precio).toFixed(2)}</span>
            <span class="status ${producto.disponible ? 'available' : 'unavailable'}">
              ${producto.disponible ? '✓ Activo' : '✗ Inactivo'}
            </span>
          </div>
          <div class="card-actions">
            <button class="btn-primary" onclick="ProductManager.abrirEditar(${producto.id})">Editar</button>
            <button class="btn-danger" onclick="ProductManager.eliminar(${producto.id})">Eliminar</button>
          </div>
        </div>
      `;
      container.appendChild(card);
    });
  }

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

  function filtrarProductos(termino) {
    const filtered = productos.filter(p => 
      p.nombre.toLowerCase().includes(termino.toLowerCase()) ||
      p.descripcion.toLowerCase().includes(termino.toLowerCase())
    );
    mostrarProductos(filtered);
  }

  function filtrarPorCategoria(categoriaId) {
    const filtered = categoriaId 
      ? productos.filter(p => p.categoria_id === parseInt(categoriaId))
      : productos;
    mostrarProductos(filtered);
  }

  function abrirEditar(id) {
    const producto = productos.find(p => p.id === id);
    if (producto) {
      document.getElementById('productModalTitle').textContent = 'Editar Producto';
      const form = document.getElementById('productForm');
      form.nombre.value = producto.nombre;
      form.descripcion.value = producto.descripcion;
      form.precio.value = producto.precio;
      form.categoria_id.value = producto.categoria_id;
      form.imagen_url.value = producto.imagen_url || '';
      form.calorias.value = producto.calorias || '';
      form.disponible.checked = producto.disponible;
      form.dataset.editId = id;
      openModal('productModal');
    }
  }

  async function guardarProducto(e) {
    e.preventDefault();
    const form = document.getElementById('productForm');
    const token = AuthAdmin.getToken();
    const editId = form.dataset.editId;
    const fileInput = document.getElementById('imageFileInput');

    try {
      const datos = {
        nombre: form.nombre.value,
        descripcion: form.descripcion.value,
        precio: parseFloat(form.precio.value),
        categoria_id: parseInt(form.categoria_id.value),
        imagen_url: form.imagen_url.value || null,
        calorias: parseInt(form.calorias.value) || null,
        disponible: form.disponible.checked
      };

      const url = editId ? `${API_BASE}/productos/${editId}` : `${API_BASE}/productos`;
      const method = editId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(datos)
      });

      const data = await response.json();

      if (data.success) {
        const productId = editId || data.data.id;

        if (fileInput.files.length > 0) {
          await subirImagen(productId, fileInput.files[0]);
        }

        alert(editId ? 'Producto actualizado' : 'Producto creado');
        closeModal('productModal');
        form.reset();
        delete form.dataset.editId;
        document.getElementById('productModalTitle').textContent = 'Agregar Producto';
        cargarProductos();
      } else {
        alert(data.message || 'Error al guardar');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error al guardar producto');
    }
  }

  async function subirImagen(productId, file) {
    const token = AuthAdmin.getToken();
    const formData = new FormData();
    formData.append('imagen', file);

    try {
      const response = await fetch(`${API_BASE}/productos/${productId}/imagen`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();
      if (!data.success) {
        console.warn('Advertencia al subir imagen:', data.message);
      }
    } catch (error) {
      console.error('Error subiendo imagen:', error);
    }
  }

  async function eliminar(id) {
    if (!confirm('¿Eliminar este producto?')) return;

    const token = AuthAdmin.getToken();

    try {
      const response = await fetch(`${API_BASE}/productos/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();

      if (data.success) {
        alert('Producto eliminado');
        await cargarProductos();
      } else {
        alert(data.message || 'Error al eliminar');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error al eliminar producto');
    }
  }

  async function cambiarPrecio(id, nuevoPrecio) {
    const token = AuthAdmin.getToken();

    try {
      const response = await fetch(`${API_BASE}/productos/${id}/precio`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ precio: parseFloat(nuevoPrecio) })
      });

      const data = await response.json();

      if (data.success) {
        cargarProductos();
      } else {
        alert(data.message || 'Error al actualizar precio');
      }
    } catch (error) {
      console.error('Error:', error);
    }
  }

  async function cambiarDisponibilidad(id, disponible) {
    const token = AuthAdmin.getToken();

    try {
      const response = await fetch(`${API_BASE}/productos/${id}/disponibilidad`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ disponible })
      });

      const data = await response.json();

      if (data.success) {
        cargarProductos();
      } else {
        alert(data.message || 'Error');
      }
    } catch (error) {
      console.error('Error:', error);
    }
  }

  function llenarSelectCategorias() {
    const selectProduct = document.getElementById('categorySelect');
    const selectFilter = document.getElementById('categoryFilter');
    
    if (selectProduct) {
      selectProduct.innerHTML = '<option value="">Seleccionar...</option>';
      categorias.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.id;
        option.textContent = cat.nombre;
        selectProduct.appendChild(option);
      });
    }

    if (selectFilter) {
      selectFilter.innerHTML = '<option value="">Todas las categorías</option>';
      categorias.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.id;
        option.textContent = cat.nombre;
        selectFilter.appendChild(option);
      });
    }
  }

  return {
    cargarProductos,
    cargarCategorias,
    filtrarProductos,
    filtrarPorCategoria,
    abrirEditar,
    guardarProducto,
    eliminar,
    cambiarPrecio,
    cambiarDisponibilidad,
    getProductos: () => productos
  };
})();

// ═══════════════════════════════════════════════════════════════════
// MÓDULO: PROMOCIONES
// ═══════════════════════════════════════════════════════════════════

const PromoManager = (() => {
  let promociones = [];

  async function cargarPromociones() {
    try {
      const token = AuthAdmin.getToken();
      const response = await fetch(`${API_BASE}/promociones`, {
        cache: 'no-store',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (data.success) {
        promociones = data.data;
        mostrarPromociones(promociones);
        actualizarEstadisticas();
      }
    } catch (error) {
      console.error('Error cargando promociones:', error);
    }
  }

  function mostrarPromociones(lista) {
    const container = document.getElementById('promocionList');
    container.innerHTML = '';

    if (lista.length === 0) {
      container.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #999;">No hay promociones</p>';
      return;
    }

    lista.forEach(promo => {
      const card = document.createElement('div');
      card.className = 'promo-card';
      card.innerHTML = `
        <h3>${promo.titulo}</h3>
        <p>${promo.descripcion}</p>
        <p><strong>Tipo:</strong> ${promo.tipo}</p>
        <p><strong>Valor:</strong> ${promo.valor}</p>
        <p><strong>Código:</strong> ${promo.codigo_promocional || 'N/A'}</p>
        <p><strong>Vigencia:</strong> ${promo.fecha_inicio} al ${promo.fecha_fin}</p>
        <div class="card-actions">
          <button class="btn-primary" onclick="PromoManager.abrirEditar(${promo.id})">Editar</button>
          <button class="btn-danger" onclick="PromoManager.eliminar(${promo.id})">Eliminar</button>
        </div>
      `;
      container.appendChild(card);
    });
  }

  function abrirEditar(id) {
    const promo = promociones.find(p => p.id === id);
    if (promo) {
      document.getElementById('promoModalTitle').textContent = 'Editar Promoción';
      const form = document.getElementById('promoForm');
      form.titulo.value = promo.titulo;
      form.descripcion.value = promo.descripcion;
      form.tipo.value = promo.tipo;
      form.valor.value = promo.valor;
      form.codigo_promocional.value = promo.codigo_promocional || '';
      form.min_compra.value = promo.min_compra || '';
      form.fecha_inicio.value = promo.fecha_inicio;
      form.fecha_fin.value = promo.fecha_fin;
      form.dataset.editId = id;
      openModal('promoModal');
    }
  }

  async function guardarPromocion(e) {
    e.preventDefault();
    const form = document.getElementById('promoForm');
    const token = AuthAdmin.getToken();
    const editId = form.dataset.editId;

    const datos = {
      titulo: form.titulo.value,
      descripcion: form.descripcion.value,
      tipo: form.tipo.value,
      valor: parseFloat(form.valor.value),
      codigo_promocional: form.codigo_promocional.value || null,
      min_compra: parseFloat(form.min_compra.value) || 0,
      fecha_inicio: form.fecha_inicio.value,
      fecha_fin: form.fecha_fin.value,
      activa: true
    };

    try {
      const url = editId ? `${API_BASE}/promociones/${editId}` : `${API_BASE}/promociones`;
      const method = editId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(datos)
      });

      const data = await response.json();

      if (data.success) {
        alert(editId ? 'Promoción actualizada' : 'Promoción creada');
        closeModal('promoModal');
        form.reset();
        delete form.dataset.editId;
        document.getElementById('promoModalTitle').textContent = 'Agregar Promoción';
        cargarPromociones();
      } else {
        alert(data.message || 'Error al guardar');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error al guardar promoción');
    }
  }

  async function eliminar(id) {
    if (!confirm('¿Eliminar esta promoción?')) return;

    const token = AuthAdmin.getToken();

    try {
      const response = await fetch(`${API_BASE}/promociones/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();

      if (data.success) {
        alert('Promoción eliminada');
        cargarPromociones();
      } else {
        alert(data.message || 'Error al eliminar');
      }
    } catch (error) {
      console.error('Error:', error);
    }
  }

  function getPromociones() {
    return promociones;
  }

  return { cargarPromociones, abrirEditar, guardarPromocion, eliminar, getPromociones };
})();

// ═══════════════════════════════════════════════════════════════════
// FUNCIONES DE SECCIONES
// ═══════════════════════════════════════════════════════════════════

function mostrarSeccion(sectionId) {
  document.querySelectorAll('.admin-section').forEach(section => {
    section.classList.remove('active');
  });

  document.querySelectorAll('.menu-item').forEach(item => {
    item.classList.remove('active');
  });

  const section = document.getElementById(sectionId);
  if (section) {
    section.classList.add('active');
  }

  document.querySelector(`[data-section="${sectionId}"]`)?.classList.add('active');

  if (sectionId === 'precios') mostrarPrecios();
  if (sectionId === 'disponibilidad') mostrarDisponibilidad();
  if (sectionId === 'estadisticas') actualizarEstadisticas();
}

function mostrarPrecios() {
  const productos = ProductManager.getProductos();
  const tbody = document.getElementById('pricesTableBody');
  tbody.innerHTML = '';

  productos.forEach(producto => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${producto.nombre}</td>
      <td>$${parseFloat(producto.precio).toFixed(2)}</td>
      <td>
        <input type="number" class="price-input" value="${producto.precio}" step="0.01" 
               id="price-${producto.id}">
      </td>
      <td>
        <button class="btn-success" onclick="ProductManager.cambiarPrecio(${producto.id}, document.getElementById('price-${producto.id}').value)">
          Guardar
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function mostrarDisponibilidad() {
  const productos = ProductManager.getProductos();
  const container = document.getElementById('availList');
  container.innerHTML = '';

  productos.forEach(producto => {
    const card = document.createElement('div');
    card.className = 'availability-card';
    card.innerHTML = `
      <div>
        <h3>${producto.nombre}</h3>
        <p>$${parseFloat(producto.precio).toFixed(2)}</p>
      </div>
      <div class="toggle-switch ${producto.disponible ? 'active' : ''}" 
           onclick="ProductManager.cambiarDisponibilidad(${producto.id}, ${!producto.disponible})">
        <div class="toggle-knob"></div>
      </div>
    `;
    container.appendChild(card);
  });
}

function actualizarEstadisticas() {
  const productos = ProductManager.getProductos();
  const promociones = PromoManager.getPromociones();
  const totalProducts = productos.length;
  const availableProducts = productos.filter(p => p.disponible).length;
  const totalPromos = promociones.length;
  const activePromos = promociones.filter(p => p.activa).length;

  document.getElementById('totalProducts').textContent = totalProducts;
  document.getElementById('availableProducts').textContent = availableProducts;
  document.getElementById('totalPromos').textContent = totalPromos;
  document.getElementById('activePromos').textContent = activePromos;
}

// ═══════════════════════════════════════════════════════════════════
// INICIALIZACIÓN
// ═══════════════════════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', async () => {
  if (!AuthAdmin.verificarAutenticacion()) return;

  await ProductManager.cargarCategorias();
  await ProductManager.cargarProductos();
  await PromoManager.cargarPromociones();

  document.querySelectorAll('.menu-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      mostrarSeccion(e.currentTarget.dataset.section);
    });
  });

  const searchProduct = document.getElementById('searchProduct');
  const categoryFilter = document.getElementById('categoryFilter');

  searchProduct.addEventListener('input', (e) => {
    ProductManager.filtrarProductos(e.target.value);
  });

  if (categoryFilter) {
    categoryFilter.addEventListener('change', (e) => {
      ProductManager.filtrarPorCategoria(e.target.value);
    });
  }

  document.getElementById('productForm').addEventListener('submit', ProductManager.guardarProducto);
  document.getElementById('promoForm').addEventListener('submit', PromoManager.guardarPromocion);

  document.getElementById('addProductBtn').addEventListener('click', () => {
    document.getElementById('productForm').reset();
    delete document.getElementById('productForm').dataset.editId;
    document.getElementById('productModalTitle').textContent = 'Agregar Producto';
    document.getElementById('imageFileInput').value = '';
    document.querySelectorAll('.image-tab').forEach(el => el.classList.remove('active'));
    document.getElementById('image-url-tab').classList.add('active');
    document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.tab-btn')[0].classList.add('active');
    openModal('productModal');
  });

  document.getElementById('addPromoBtn').addEventListener('click', () => {
    document.getElementById('promoForm').reset();
    delete document.getElementById('promoForm').dataset.editId;
    document.getElementById('promoModalTitle').textContent = 'Agregar Promoción';
    openModal('promoModal');
  });

  document.getElementById('logoutBtn').addEventListener('click', () => {
    if (confirm('¿Cerrar sesión?')) {
      AuthAdmin.logout();
    }
  });

  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('show');
      }
    });
  });
});
