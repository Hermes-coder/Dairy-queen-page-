/**
 * ═══════════════════════════════════════════════════════════════════
 * DAIRY QUEEN - SCRIPT PRINCIPAL
 * ═══════════════════════════════════════════════════════════════════
 * 
 * @description Script principal de interactividad para Dairy Queen
 * @author Wilbert
 * @version 3.0.0
 * @date 2026-05-28
 */

'use strict';

// ═══════════════════════════════════════════════════════════════════
// ① MÓDULO: AUTHENTICATION (Autenticación y Login)
// ═══════════════════════════════════════════════════════════════════

const AuthManager = (() => {
  const TOKEN_KEY = 'dq_token';
  const USER_KEY = 'dq_user';

  function getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  function getUser() {
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
  }

  function setToken(token) {
    localStorage.setItem(TOKEN_KEY, token);
  }

  function setUser(user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    location.reload();
  }

  async function register(nombre, email, password) {
    try {
      const response = await fetch('http://localhost:3000/api/v1/usuarios/registro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, email, contraseña: password, confirmarContraseña: password })
      });
      const data = await response.json();
      
      if (data.success) {
        setToken(data.data.token);
        setUser(data.data.usuario);
        return { success: true, message: '✅ Cuenta creada exitosamente' };
      } else {
        return { success: false, message: data.message || 'Error al crear la cuenta' };
      }
    } catch (error) {
      console.error('Error en registro:', error);
      return { success: false, message: 'Error de conexión' };
    }
  }

  async function login(email, password) {
    try {
      // Soporte local para credenciales de administrador (admin / 123)
      if (email === 'admin' && password === '123') {
        const adminUser = { nombre: 'admin', email: 'admin', role: 'admin' };
        setToken('local-admin-token');
        setUser(adminUser);
        return { success: true, message: '✅ Sesión iniciada (admin local)' };
      }

      const response = await fetch('http://localhost:3000/api/v1/usuarios/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, contraseña: password })
      });
      const data = await response.json();
      
      if (data.success) {
        setToken(data.data.token);
        setUser(data.data.usuario);
        return { success: true, message: '✅ Sesión iniciada' };
      } else {
        return { success: false, message: data.message || 'Error al iniciar sesión' };
      }
    } catch (error) {
      console.error('Error en login:', error);
      return { success: false, message: 'Error de conexión' };
    }
  }

  return { getToken, getUser, setToken, setUser, logout, register, login };
})();

function isAdminUser(user) {
  if (!user) return false;
  const role = user.rol || user.role;
  return role === 'admin' || user.nombre === 'admin' || user.email === 'admin';
}

// ═══════════════════════════════════════════════════════════════════
// ② MÓDULO: MODAL MANAGER (Gestión de modales - OPTIMIZED)
// ═══════════════════════════════════════════════════════════════════

const ModalManager = (() => {
  let activeModal = null;
  const modals = ['loginModal', 'cartModal'];
  // añadir accountModal y receiptModal para gestión de ventana
  const extendedModals = ['loginModal', 'cartModal', 'accountModal', 'receiptModal'];

  function open(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.style.display = 'flex';
      activeModal = modalId;
      document.body.style.overflow = 'hidden';
    }
  }

  function close(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.style.display = 'none';

      // Siempre resetear overflow cuando se cierra un modal
      // Verificar si hay otros modales abiertos (incluyendo accountModal)
      const anyModalOpen = extendedModals.some(id => {
        const m = document.getElementById(id);
        return m && m.style.display === 'flex';
      });

      if (!anyModalOpen) {
        document.body.style.overflow = 'auto';
        activeModal = null;
      }
    }
  }

  function closeAll() {
    extendedModals.forEach(id => {
      const modal = document.getElementById(id);
      if (modal) modal.style.display = 'none';
    });
    document.body.style.overflow = 'auto';
    activeModal = null;
  }

  function setupLoginTabs() {
    const tabs = document.querySelectorAll('.login-tab');
    const contents = document.querySelectorAll('.login-tab-content');

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        requestAnimationFrame(() => {
          tabs.forEach(t => t.classList.remove('active'));
          contents.forEach(c => c.classList.remove('active'));
          
          tab.classList.add('active');
          const tabName = tab.dataset.tab;
          const tabContent = document.getElementById(tabName + 'Tab');
          if (tabContent) tabContent.classList.add('active');
        });
      });
    });
  }

  return { open, close, closeAll, setupLoginTabs };
})();

// ═══════════════════════════════════════════════════════════════════
// ③ MÓDULO: PRODUCT MANAGER (Gestión de productos)
// ═══════════════════════════════════════════════════════════════════

const ProductManager = (() => {
  let allProducts = [];
  let currentCategory = null;
  let lastProductCount = 0;

  async function loadProducts() {
    try {
      console.log('📥 Cargando productos desde API...');
      const response = await fetch('http://localhost:3000/api/v1/productos');
      const data = await response.json();
      
      if (data.success && data.data) {
        allProducts = data.data;
        console.log(`✅ ${allProducts.length} productos cargados`);
        
        // Detectar cambios
        if (lastProductCount !== allProducts.length) {
          console.log('🔄 Número de productos cambió, actualizando...');
          lastProductCount = allProducts.length;
        }
        
        renderProducts(allProducts);
        loadCategories();
        return true;
      } else {
        console.error('Error en respuesta del API:', data);
        return false;
      }
    } catch (error) {
      console.error('❌ Error cargando productos:', error);
      return false;
    }
  }

  async function loadCategories() {
    try {
      const response = await fetch('http://localhost:3000/api/v1/productos/categorias');
      const data = await response.json();
      
      if (data.success && data.data) {
        updateCategoryFilters(data.data);
      }
    } catch (error) {
      console.error('Error cargando categorías:', error);
    }
  }

  function updateCategoryFilters(categories) {
    const filterContainer = document.getElementById('categoryFiltersContainer');
    if (!filterContainer) return;

    const buttons = categories.map(cat => `
      <button class="category-btn" onclick="ProductManager.filterByCategory(${cat.id})">
        ${cat.icono} ${cat.nombre}
      </button>
    `).join('');

    filterContainer.innerHTML = `
      <button class="category-btn active" onclick="ProductManager.filterByCategory(null)">
        ✓ Todos
      </button>
      ${buttons}
    `;
  }

  function renderProducts(products) {
    const container = document.getElementById('productosContainer');
    if (!container) {
      console.error('❌ Contenedor #productosContainer no encontrado');
      return;
    }

    if (products.length === 0) {
      container.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 40px;">No hay productos disponibles</p>';
      return;
    }

    container.innerHTML = products.map(producto => `
      <div class="product-card reveal" data-product-id="${producto.id}">
        <div class="product-image">
          ${producto.imagen_url 
            ? `<img src="${producto.imagen_url}" alt="${producto.nombre}" loading="lazy">`
            : `<div style="background: linear-gradient(135deg, #C41E3A 0%, #FFB81C 100%); display: flex; align-items: center; justify-content: center; height: 200px; color: white; font-size: 14px; text-align: center; padding: 20px;">
                ${producto.nombre}
              </div>`
          }
        </div>
        <div class="product-info">
          <h3 class="product-name">${producto.nombre}</h3>
          <p class="product-description">${producto.descripcion}</p>
          <div class="product-footer">
            <span class="product-price">$${parseFloat(producto.precio).toFixed(2)}</span>
            <button class="btn-add-cart" onclick="handleAddToCart(${producto.id}, '${producto.nombre}', ${producto.precio})">
              🛒 Agregar
            </button>
          </div>
        </div>
      </div>
    `).join('');

    requestAnimationFrame(() => ScrollReveal.init());
  }

  function filterByCategory(categoryId) {
    currentCategory = categoryId;
    if (categoryId === null || categoryId === '') {
      renderProducts(allProducts);
    } else {
      const filtered = allProducts.filter(p => p.categoria_id === categoryId);
      renderProducts(filtered);
    }
  }

  return {
    loadProducts,
    filterByCategory,
    getAll: () => allProducts
  };
})();

// ═══════════════════════════════════════════════════════════════════
// ④ MÓDULO: CART MANAGER (Gestión del carrito)
// ═══════════════════════════════════════════════════════════════════

const CartManager = (() => {
  const STORAGE_KEY = 'dq_cart';

  function getCart() {
    const cart = localStorage.getItem(STORAGE_KEY);
    return cart ? JSON.parse(cart) : [];
  }

  function addToCart(productId, name, price) {
    const cart = getCart();
    const existing = cart.find(item => item.id === productId);

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        id: productId,
        name,
        price: parseFloat(price),
        quantity: 1
      });
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    updateCartBadge();
    showNotification(`✅ ${name} agregado al carrito`);
    return true;
  }

  function removeFromCart(productId) {
    let cart = getCart();
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    updateCartBadge();
    renderCart();
    return true;
  }

  function updateQuantity(productId, quantity) {
    const cart = getCart();
    const item = cart.find(i => i.id === productId);
    if (item) {
      item.quantity = Math.max(1, quantity);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
      updateCartBadge();
      renderCart();
    }
  }

  function clearCart() {
    localStorage.removeItem(STORAGE_KEY);
    updateCartBadge();
    renderCart();
    return true;
  }

  function updateCartBadge() {
    const cart = getCart();
    const total = cart.reduce((sum, item) => sum + item.quantity, 0);
    const badge = document.getElementById('cartCount');
    if (badge) badge.textContent = total;
  }

  function renderCart() {
    const cart = getCart();
    const container = document.getElementById('cartItems');
    
    if (!container) return;

    if (cart.length === 0) {
      container.innerHTML = '<p class="cart-empty">Tu carrito está vacío</p>';
      updateCartSummary();
      return;
    }

    container.innerHTML = cart.map(item => `
      <div class="cart-item">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">$${item.price.toFixed(2)}</div>
        </div>
        <div class="cart-item-quantity">
          <button onclick="CartManager.updateQuantity(${item.id}, ${item.quantity - 1})">−</button>
          <span>${item.quantity}</span>
          <button onclick="CartManager.updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
        </div>
        <button class="cart-item-remove" onclick="CartManager.removeFromCart(${item.id})">🗑️</button>
      </div>
    `).join('');

    updateCartSummary();
  }

  function updateCartSummary() {
    const cart = getCart();
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.16;
    const total = subtotal + tax;

    document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('taxAmount').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('totalPrice').textContent = `$${total.toFixed(2)}`;
  }

  return {
    getCart,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    updateCartBadge,
    renderCart,
    updateCartSummary
  };
})();

// ═══════════════════════════════════════════════════════════════════
// ⑤ MÓDULO: STORE MANAGER (Carga de tiendas)
// ═══════════════════════════════════════════════════════════════════

const StoreManager = (() => {
  async function loadStores() {
    try {
      const response = await fetch('http://localhost:3000/api/v1/tiendas');
      const data = await response.json();
      
      if (data.success && data.data) {
        const select = document.getElementById('tiendaId');
        if (select) {
          data.data.forEach(store => {
            const option = document.createElement('option');
            option.value = store.id;
            option.textContent = `${store.nombre} - ${store.ciudad}`;
            select.appendChild(option);
          });
        }
        return true;
      }
    } catch (error) {
      console.error('Error cargando tiendas:', error);
    }
    return false;
  }

  return { loadStores };
})();

// ═══════════════════════════════════════════════════════════════════
// ⑥ MÓDULO: SCROLL REVEAL (Animaciones al desplazarse - OPTIMIZED)
// ═══════════════════════════════════════════════════════════════════

const ScrollReveal = (() => {
  let observer = null;

  function init() {
    if (!('IntersectionObserver' in window)) {
      enableFallback();
      return;
    }

    try {
      const observerOptions = {
        threshold: 0.08,
        rootMargin: '0px 0px -30px 0px'
      };

      observer = new IntersectionObserver(handleIntersection, observerOptions);
      const revealElements = document.querySelectorAll('.reveal');
      
      revealElements.forEach(element => {
        observer.observe(element);
      });

      if (revealElements.length > 0) {
        console.log(`✓ ScrollReveal iniciado con ${revealElements.length} elementos`);
      }
    } catch (error) {
      console.error('Error inicializando ScrollReveal:', error);
      enableFallback();
    }
  }

  function handleIntersection(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting && entry.target) {
        entry.target.classList.add('visible');
        // Unobserve para optimizar rendimiento
        if (observer) observer.unobserve(entry.target);
      }
    });
  }

  function enableFallback() {
    const revealElements = document.querySelectorAll('.reveal');
    revealElements.forEach(element => {
      element.classList.add('visible');
    });
  }

  return { init };
})();

// ═══════════════════════════════════════════════════════════════════
// ⑦ MÓDULO: TAB INTERACTION (Filtrado de menú - OPTIMIZED)
// ═══════════════════════════════════════════════════════════════════

const TabInteraction = (() => {
  const CONFIG = {
    tabButtonSelector: 'button[role="tab"]',
    activeClass: 'active'
  };
  
  let isProcessing = false;

  function init() {
    try {
      const tabButtons = document.querySelectorAll(CONFIG.tabButtonSelector);

      if (tabButtons.length === 0) {
        console.warn('No se encontraron elementos tab');
        return;
      }

      tabButtons.forEach(button => {
        button.addEventListener('click', handleTabClick);
      });

      console.log(`✓ TabInteraction iniciado con ${tabButtons.length} tabs`);
    } catch (error) {
      console.error('Error inicializando TabInteraction:', error);
    }
  }

  function handleTabClick(event) {
    if (isProcessing) return; // Prevenir clicks rápidos
    isProcessing = true;

    try {
      const clickedTab = event.currentTarget;
      const categoryId = clickedTab.dataset.category ? parseInt(clickedTab.dataset.category) : null;
      
      const allTabs = document.querySelectorAll(CONFIG.tabButtonSelector);
      allTabs.forEach(tab => {
        tab.classList.remove(CONFIG.activeClass);
      });

      clickedTab.classList.add(CONFIG.activeClass);
      ProductManager.filterByCategory(categoryId);
      console.log(`📂 Filtro aplicado: Categoría ${categoryId === null ? 'Todas' : categoryId}`);
      
      // Reiniciar scroll reveal para nuevos elementos
      setTimeout(() => {
        ScrollReveal.init();
        isProcessing = false;
      }, 50);
    } catch (error) {
      console.error('Error manejando click de tab:', error);
      isProcessing = false;
    }
  }

  return { init };
})();

// ═══════════════════════════════════════════════════════════════════
// ⑧ UTILIDADES (Utils)
// ═══════════════════════════════════════════════════════════════════

// Debounce function para optimizar event listeners
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

function handleAddToCart(productId, name, price) {
  CartManager.addToCart(productId, name, price);
}

function showNotification(message) {
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #4CAF50;
    color: white;
    padding: 15px 20px;
    border-radius: 5px;
    z-index: 10000;
    animation: slideIn 0.3s ease;
  `;
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// ═══════════════════════════════════════════════════════════════════
// ⑨ MÓDULO: APP INITIALIZATION
// ═══════════════════════════════════════════════════════════════════

const AppInit = (() => {
  function init() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initializeApp);
    } else {
      initializeApp();
    }
  }

  async function initializeApp() {
    console.log('🚀 Dairy Queen App iniciando...');
    
    try {
      // Cargar productos y tiendas
      await ProductManager.loadProducts();
      await StoreManager.loadStores();
      
      // Inicializar módulos
      ScrollReveal.init();
      TabInteraction.init();
      ModalManager.setupLoginTabs();

      // Configurar eventos de modales
      setupModalEvents();
      setupPasswordToggles();

      // Actualizar carrito
      CartManager.updateCartBadge();
      CartManager.renderCart();

      // Mostrar usuario si está logeado
      updateAuthUI();

      // Hacer polling de productos cada 5 segundos para detectar cambios desde admin
      setInterval(() => {
        ProductManager.loadProducts();
      }, 5000);

      console.log('✅ Dairy Queen App completamente cargada');
    } catch (error) {
      console.error('❌ Error durante la inicialización:', error);
    }
  }

  function setupModalEvents() {
    // Login Modal
    const loginBtn = document.getElementById('loginBtn');
    const closeLoginBtn = document.getElementById('closeLoginBtn');
    const cartBtn = document.getElementById('cartBtn');
    const closeCartBtn = document.getElementById('closeCartBtn');

    if (loginBtn) {
      loginBtn.addEventListener('click', () => {
        const user = AuthManager.getUser();
        if (user) {
          renderAccount();
          ModalManager.open('accountModal');
        } else {
          ModalManager.open('loginModal');
        }
      });
    }

    if (closeLoginBtn) {
      closeLoginBtn.addEventListener('click', () => {
        ModalManager.close('loginModal');
      });
    }

    // Carrito Modal - optimizado con requestAnimationFrame
    if (cartBtn) {
      cartBtn.addEventListener('click', () => {
        requestAnimationFrame(() => {
          CartManager.renderCart();
          ModalManager.open('cartModal');
        });
      });
    }

    if (closeCartBtn) {
      closeCartBtn.addEventListener('click', () => {
        ModalManager.close('cartModal');
      });
    }

    // Account modal events
    const closeAccountBtn = document.getElementById('closeAccountBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const viewOrdersBtn = document.getElementById('viewOrdersBtn');

    if (closeAccountBtn) {
      closeAccountBtn.addEventListener('click', () => {
        hideOrdersPanel();
        ModalManager.close('accountModal');
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        if (confirm('¿Seguro que deseas cerrar sesión?')) {
          hideOrdersPanel();
          AuthManager.logout();
        }
      });
    }

    if (viewOrdersBtn) {
      viewOrdersBtn.addEventListener('click', () => {
        showOrdersPanel();
        loadAndRenderOrders();
      });
    }

    // Close receipt button
    const closeReceiptBtn = document.getElementById('closeReceiptBtn');
    if (closeReceiptBtn) {
      closeReceiptBtn.addEventListener('click', () => ModalManager.close('receiptModal'));
    }

    // Cerrar modal al hacer click fuera - delegación de eventos
    document.addEventListener('click', (e) => {
      // Cerrar si hace click en el fondo del modal (no en el contenido)
      if (e.target.id === 'loginModal') {
        ModalManager.close('loginModal');
      } else if (e.target.id === 'cartModal') {
        ModalManager.close('cartModal');
      } else if (e.target.id === 'receiptModal') {
        ModalManager.close('receiptModal');
      }
    });

    // Formularios de login/registro
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const checkoutForm = document.getElementById('checkoutForm');
    const entregaTipo = document.getElementById('entregaTipo');
    const applyPromoBtn = document.getElementById('applyPromo');

    if (loginForm) loginForm.addEventListener('submit', handleLogin);
    if (registerForm) registerForm.addEventListener('submit', handleRegister);
    if (checkoutForm) checkoutForm.addEventListener('submit', handleCheckout);
    if (entregaTipo) entregaTipo.addEventListener('change', toggleDeliveryAddress);
    if (applyPromoBtn) applyPromoBtn.addEventListener('click', applyPromoCode);
  }

  function setupPasswordToggles() {
    const toggleButtons = document.querySelectorAll('.toggle-password');
    if (toggleButtons.length === 0) return;

    toggleButtons.forEach(button => {
      button.addEventListener('click', () => {
        const targetId = button.dataset.target;
        const input = document.getElementById(targetId);
        if (!input) return;

        const isHidden = input.type === 'password';
        input.type = isHidden ? 'text' : 'password';
        button.setAttribute('aria-label', isHidden ? 'Ocultar contraseña' : 'Mostrar contraseña');
      });
    });
  }

  function renderAccount() {
    const user = AuthManager.getUser();
    const accountName = document.getElementById('accountName');
    const accountEmail = document.getElementById('accountEmail');
    const ordersList = document.getElementById('accountOrders');

    if (!user) return;
    if (accountName) accountName.textContent = user.nombre || user.email || 'Usuario';
    if (accountEmail) accountEmail.textContent = user.email || '';
    if (ordersList) {
      ordersList.innerHTML = '';
      ordersList.classList.remove('is-visible');
    }
  }

  function showOrdersPanel() {
    const ordersList = document.getElementById('accountOrders');
    if (!ordersList) return;
    ordersList.classList.add('is-visible');
  }

  function hideOrdersPanel() {
    const ordersList = document.getElementById('accountOrders');
    if (!ordersList) return;
    ordersList.innerHTML = '';
    ordersList.classList.remove('is-visible');
  }

  async function loadAndRenderOrders() {
    const user = AuthManager.getUser();
    const ordersList = document.getElementById('accountOrders');
    if (!user || !ordersList) return;
    ordersList.classList.add('is-visible');
    ordersList.innerHTML = '<p class="text-muted">Cargando órdenes...</p>';
    try {
      // Usar el cliente API del frontend para obtener órdenes (endpoint: GET /api/v1/ordenes)
      const data = await DairyQueenAPI.ordenes.obtenerMias();
      if (data && data.success && Array.isArray(data.data)) {
        if (data.data.length === 0) {
          ordersList.innerHTML = '<p class="text-muted">No tienes órdenes aún.</p>';
          return;
        }

        ordersList.innerHTML = data.data.map(o => {
          const totalNum = Number(o.total) || 0;
          const dateStr = new Date(o.creado_en || o.creado_at || o.created_at || Date.now()).toLocaleString();
          return `
          <div class="order-item">
            <div><strong>${o.numero_orden || ('Orden #' + o.id)}</strong> — ${o.estado || 'Pendiente'}</div>
            <div class="order-date">${dateStr}</div>
            <div class="order-store">${o.tienda_nombre || ''}</div>
            <div class="order-total">Total: $${totalNum.toFixed(2)}</div>
          </div>
        `}).join('');
      } else {
        ordersList.innerHTML = '<p class="text-muted">No se pudieron cargar las órdenes.</p>';
      }
    } catch (error) {
      console.error('Error cargando órdenes:', error);
      ordersList.innerHTML = '<p class="text-muted">Error al cargar órdenes.</p>';
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    const result = await AuthManager.login(email, password);
    if (result.success) {
      showNotification(result.message);
      setTimeout(() => {
        ModalManager.close('loginModal');
        updateAuthUI();

        const user = AuthManager.getUser();
        if (isAdminUser(user)) {
          window.location.href = 'admin.html';
          return;
        }
        // Si venimos de intentar hacer checkout sin sesión, abrir carrito
        const after = sessionStorage.getItem('dq_after_login');
        if (after === 'checkout') {
          sessionStorage.removeItem('dq_after_login');
          CartManager.renderCart();
          ModalManager.open('cartModal');
        }
      }, 500);
    } else {
      showNotification('❌ ' + result.message);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    const nombre = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const confirm = document.getElementById('registerConfirm').value;

    if (password !== confirm) {
      showNotification('❌ Las contraseñas no coinciden');
      return;
    }

    const result = await AuthManager.register(nombre, email, password);
    if (result.success) {
      showNotification(result.message);
      setTimeout(() => {
        ModalManager.close('loginModal');
        updateAuthUI();
      }, 500);
    } else {
      showNotification('❌ ' + result.message);
    }
  }

  async function handleCheckout(e) {
    e.preventDefault();
    
    const user = AuthManager.getUser();
    if (!user) {
      // Guardar intención y redirigir al modal de login para mejor UX
      sessionStorage.setItem('dq_after_login', 'checkout');
      ModalManager.close('cartModal');
      ModalManager.open('loginModal');
      showNotification('ℹ️ Inicia sesión para continuar con tu compra');
      return;
    }

    const cart = CartManager.getCart();
    if (cart.length === 0) {
      showNotification('❌ Tu carrito está vacío');
      return;
    }

    const tiendaId = document.getElementById('tiendaId').value;
    const tipoEntrega = document.getElementById('entregaTipo').value;
    const direccion = document.getElementById('direccion').value;

    if (!tiendaId) {
      showNotification('❌ Selecciona una tienda');
      return;
    }

    if (tipoEntrega === 'domicilio' && !direccion) {
      showNotification('❌ Ingresa tu dirección de entrega');
      return;
    }

    const items = cart.map(item => ({
      producto_id: item.id,
      cantidad: item.quantity
    }));

    const tipoEntregaApi = tipoEntrega === 'domicilio' ? 'delivery' : 'recoger';

    try {
      // Sincronizar carrito local con carrito del servidor
      await fetch('http://localhost:3000/api/v1/ordenes/carrito', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${AuthManager.getToken()}`
        }
      });

      for (const item of items) {
        await fetch('http://localhost:3000/api/v1/ordenes/carrito', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${AuthManager.getToken()}`
          },
          body: JSON.stringify({
            producto_id: item.producto_id,
            cantidad: item.cantidad,
            instrucciones: ''
          })
        });
      }

      const response = await fetch('http://localhost:3000/api/v1/ordenes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${AuthManager.getToken()}`
        },
        body: JSON.stringify({
          tienda_id: parseInt(tiendaId),
          tipo_entrega: tipoEntregaApi,
          direccion_entrega: tipoEntrega === 'domicilio' ? direccion : null,
          instrucciones_especiales: null,
          metodo_pago: 'efectivo'
        })
      });

      const data = await response.json();
      if (data.success) {
        // Mostrar ticket/recibo más profesional
        const orden = data.data;
        populateReceiptModal(orden);
        CartManager.clearCart();
        setTimeout(() => {
          ModalManager.close('cartModal');
        }, 800);
        // Abrir modal de recibo
        setTimeout(() => ModalManager.open('receiptModal'), 900);
      } else {
        showNotification('❌ ' + (data.message || 'Error al procesar la compra'));
      }
    } catch (error) {
      console.error('Error:', error);
      showNotification('❌ Error de conexión');
    }
  }

  function populateReceiptModal(orden) {
    try {
      const folioEl = document.getElementById('receiptFolio');
      const dateEl = document.getElementById('receiptDate');
      const storeEl = document.getElementById('receiptStore');
      const deliveryEl = document.getElementById('receiptDelivery');
      const addressGroup = document.getElementById('receiptAddressGroup');
      const addressEl = document.getElementById('receiptAddress');
      const itemsEl = document.getElementById('receiptItems');
      const subtotalEl = document.getElementById('receiptSubtotal');
      const taxEl = document.getElementById('receiptTax');
      const shippingEl = document.getElementById('receiptShipping');
      const totalEl = document.getElementById('receiptTotal');

      if (!orden) return;

      folioEl.textContent = orden.numero_orden || `DQ-${Date.now()}`;
      dateEl.textContent = new Date(orden.creado_en || Date.now()).toLocaleString();
      storeEl.textContent = orden.tienda_nombre || (document.getElementById('tiendaId').selectedOptions[0]?.text || '--');
      deliveryEl.textContent = orden.tipo_entrega || orden.tipoEntrega || 'N/A';

      if (orden.direccion_entrega) {
        addressGroup.style.display = 'block';
        addressEl.textContent = orden.direccion_entrega;
      } else {
        addressGroup.style.display = 'none';
      }

      // Cargar detalles desde endpoint si no vienen en la orden
      const detalles = orden.detalles || [];
      if (detalles.length === 0 && orden.id) {
        const API_URL = 'http://localhost:3000/api/v1';
        fetch(`${API_URL}/ordenes/${orden.id}`, {
          headers: { 'Authorization': `Bearer ${AuthManager.getToken()}` }
        }).then(r => r.json()).then(d => {
          if (d.success && d.data && d.data.detalles) renderReceiptItems(d.data.detalles);
        }).catch(() => renderReceiptItems([]));
      } else {
        renderReceiptItems(detalles);
      }

      function renderReceiptItems(items) {
        itemsEl.innerHTML = items.map(i => {
          const name = i.nombre || i.producto_nombre || (i.producto && i.producto.nombre) || 'Producto';
          const qty = Number(i.cantidad || i.qty || 1);
          const priceNum = Number(i.precio_unitario ?? i.precio ?? i.precio_unit ?? i.subtotal ?? 0);
          const unitPrice = priceNum && priceNum > 0 && i.subtotal ? (priceNum) : (Number(i.precio_unitario ?? i.precio ?? i.precio_unit ?? 0));
          return `
          <div class="receipt-item">
            <div class="ri-name">${name}</div>
            <div class="ri-qty">${qty} x $${(Number(i.precio_unitario ?? i.precio ?? i.precio_unit ?? 0)).toFixed(2)}</div>
          </div>
        `}).join('');

        let subtotal = Number(orden.subtotal ?? 0);
        if (!subtotal) {
          subtotal = items.reduce((s, it) => {
            const itemSubtotal = Number(it.subtotal ?? (Number(it.precio_unitario ?? it.precio ?? it.precio_unit ?? 0) * Number(it.cantidad ?? it.qty ?? 1)));
            return s + (isNaN(itemSubtotal) ? 0 : itemSubtotal);
          }, 0);
        }

        const tax = Number(orden.impuestos ?? subtotal * 0.16);
        const shipping = Number(orden.costo_envio ?? 0);
        const total = Number(orden.total ?? subtotal + tax + shipping);

        subtotalEl.textContent = `$${(isNaN(subtotal) ? 0 : subtotal).toFixed(2)}`;
        taxEl.textContent = `$${(isNaN(tax) ? 0 : tax).toFixed(2)}`;
        shippingEl.textContent = `$${(isNaN(shipping) ? 0 : shipping).toFixed(2)}`;
        totalEl.textContent = `$${(isNaN(total) ? 0 : total).toFixed(2)}`;
      }
    } catch (err) {
      console.error('Error populando recibo:', err);
    }
  }

  function toggleDeliveryAddress() {
    const tipoEntrega = document.getElementById('entregaTipo').value;
    const direccionGroup = document.getElementById('direccionGroup');
    if (direccionGroup) {
      direccionGroup.style.display = tipoEntrega === 'domicilio' ? 'block' : 'none';
    }
  }

  function applyPromoCode() {
    showNotification('💡 Función de promociones disponible en la siguiente versión');
  }

  function updateAuthUI() {
    const user = AuthManager.getUser();
    const loginBtn = document.getElementById('loginBtn');
    
    if (user && loginBtn) {
      loginBtn.innerHTML = `👤 ${user.nombre || user.email}`;
    } else {
      // Usuario no autenticado
      if (loginBtn) {
        loginBtn.innerHTML = '👤 Cuenta';
      }
    }
  }

  return { init };
})();

// ═══════════════════════════════════════════════════════════════════
// ⑩ INICIAR APLICACIÓN
// ═══════════════════════════════════════════════════════════════════

AppInit.init();
