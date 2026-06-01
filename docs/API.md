# 📚 Documentación de API - Script.js

## Índice
1. [Módulo ScrollReveal](#modulo-scrollreveal)
2. [Módulo TabInteraction](#modulo-tabinteraction)
3. [Módulo AppInit](#modulo-appinit)
4. [Ejemplos de Uso](#ejemplos-de-uso)
5. [Troubleshooting](#troubleshooting)

---

## Módulo ScrollReveal

### Descripción
Módulo que gestiona las animaciones de scroll reveal usando Intersection Observer API. Automaticamente agrega la clase `.visible` a los elementos cuando entran en viewport.

### API

#### `ScrollReveal.init()`
Inicializa el observador de intersecciones para todos los elementos con clase `.reveal`.

**Tipo:** `void`

**Uso:**
```javascript
ScrollReveal.init();
```

**Comportamiento:**
- Busca todos los elementos con clase `.reveal`
- Crea un Intersection Observer con threshold: 0.12
- Agrega clase `.visible` cuando el elemento entra en viewport
- Detiene la observación del elemento (optimización)

**Fallback:**
Si el navegador no soporta Intersection Observer, todos los elementos se muestran inmediatamente con la clase `.visible`.

**Ejemplo HTML:**
```html
<div class="reveal">Este elemento será animado</div>
```

**Ejemplo CSS (ya incluido en styles.css):**
```css
.reveal {
  opacity: 0;
  transform: translateY(30px);
  transition: opacity .65s ease, transform .65s ease;
}

.reveal.visible {
  opacity: 1;
  transform: translateY(0);
}
```

---

## Módulo TabInteraction

### Descripción
Módulo que maneja la interactividad de los botones de filtrado (tabs) del menú.

### API

#### `TabInteraction.init()`
Inicializa los event listeners para todos los botones tab.

**Tipo:** `void`

**Uso:**
```javascript
TabInteraction.init();
```

**Comportamiento:**
- Busca todos los elementos con selector `.tab-btn`
- Agrega event listener `click` a cada tab
- Cuando se hace click, remueve clase `.active` de todos los tabs
- Agrega clase `.active` solo al tab clickeado

**Configuración:**
```javascript
const CONFIG = {
  tabButtonSelector: '.tab-btn',      // Selector de botones
  activeClass: 'active'                // Clase para estado activo
};
```

**Ejemplo HTML:**
```html
<div class="menu-tabs">
  <button class="tab-btn active">Todos</button>
  <button class="tab-btn">Blizzards</button>
  <button class="tab-btn">Hamburguesas</button>
</div>
```

**Ejemplo CSS (ya incluido en styles.css):**
```css
.tab-btn {
  background: transparent;
  border: 2px solid #ddd;
  transition: background .2s, border-color .2s, color .2s;
}

.tab-btn.active {
  background: var(--red);
  border-color: var(--red);
  color: var(--white);
}
```

---

## Módulo AppInit

### Descripción
Módulo coordinador que inicializa toda la aplicación. Se encarga de ejecutar todos los módulos en el orden correcto.

### API

#### `AppInit.init()`
Inicia la aplicación completa.

**Tipo:** `void`

**Uso:**
```javascript
AppInit.init();  // Se ejecuta automáticamente al cargar script.js
```

**Orden de inicialización:**
1. Verifica si DOM está listo
2. Inicia ScrollReveal
3. Inicia TabInteraction
4. Muestra log de éxito

**Logs en Consola:**
```
🚀 Dairy Queen App iniciando...
✓ ScrollReveal iniciado con 24 elementos
✓ TabInteraction iniciado con 6 tabs
✅ Dairy Queen App completamente cargada
```

---

## Ejemplos de Uso

### Ejemplo 1: Agregar nuevos elementos reveal

**HTML:**
```html
<section class="reveal">
  <h2>Nueva Sección</h2>
  <p>Este texto tendrá animación al scroll</p>
</section>
```

**CSS:**
```css
.reveal {
  opacity: 0;
  transform: translateY(30px);
  transition: opacity .65s ease, transform .65s ease;
}

.reveal.visible {
  opacity: 1;
  transform: translateY(0);
}
```

**Resultado:** El elemento se animará automáticamente cuando entre en viewport.

### Ejemplo 2: Agregar nuevos tabs

**HTML:**
```html
<div class="menu-tabs">
  <button class="tab-btn active">Nuevo Tab 1</button>
  <button class="tab-btn">Nuevo Tab 2</button>
</div>
```

**Resultado:** Los nuevos tabs funcionarán automáticamente con el sistema de filtrado.

### Ejemplo 3: Personalizar threshold del ScrollReveal

**Nota:** Actualmente el threshold es 0.12. Para modificarlo:

1. Editar el archivo `script.js`
2. Buscar la línea: `threshold: 0.12`
3. Cambiar el valor (rango: 0 a 1)
   - 0 = Se dispara al borde superior
   - 0.5 = Se dispara en el medio
   - 1 = Se dispara cuando está completamente visible

---

## Troubleshooting

### Problema: Los elementos .reveal no se animan

**Causas posibles:**
1. El script no está cargado
2. No existe elemento con clase `.reveal`
3. El CSS de animación está roto

**Soluciones:**
```html
<!-- Verificar que el script esté al final del body -->
<script src="script.js" defer></script>

<!-- Verificar que tengas la clase reveal -->
<div class="reveal">...</div>

<!-- Verificar que el CSS esté cargado -->
<link rel="stylesheet" href="styles.css" />
```

### Problema: Los tabs no funcionan

**Causas posibles:**
1. Los botones no tienen clase `.tab-btn`
2. El HTML está mal estructurado
3. Conflicto con CSS

**Soluciones:**
```html
<!-- Verificar que sea un button dentro de .menu-tabs -->
<div class="menu-tabs">
  <button class="tab-btn active">...</button>
</div>

<!-- Verificar CSS -->
.tab-btn.active {
  background: var(--red);
  border-color: var(--red);
  color: var(--white);
}
```

### Problema: Errores en consola

**Revisar la consola:**
- F12 > Console tab
- Buscar errores rojo (❌)
- Buscar advertencias amarillas (⚠️)

**Errores comunes:**
```
❌ IntersectionObserver no soportado
→ El navegador es muy viejo, pero tenemos fallback

⚠️ No se encontraron elementos con clase .reveal
→ Verificar que tus elementos tengan la clase

❌ TypeError: Cannot read property 'addEventListener' of null
→ El elemento no existe en el DOM
```

### Problema: Performance lento

**Checklist:**
- [ ] ¿Hay muchos elementos .reveal? (>100)
- [ ] ¿Las animaciones son muy complejas?
- [ ] ¿Hay muchos listeners en otros elementos?

**Soluciones:**
1. Limitar elementos .reveal
2. Usar transform/opacity (más eficientes)
3. Desactivar animaciones en móviles

---

## Compatibilidad

| API | Chrome | Firefox | Safari | Edge | IE11 |
|-----|--------|---------|--------|------|------|
| Intersection Observer | ✅ 51+ | ✅ 55+ | ✅ 12.1+ | ✅ 16+ | ❌ |
| querySelector(All) | ✅ | ✅ | ✅ | ✅ | ✅ |
| classList | ✅ | ✅ | ✅ | ✅ | ✅ |
| addEventListener | ✅ | ✅ | ✅ | ✅ | ✅ |
| DOMContentLoaded | ✅ | ✅ | ✅ | ✅ | ✅ |

**Nota:** El navegadores sin Intersection Observer usan fallback automáticamente.

---

## Cambios Futuros Recomendados

1. **Caching de elementos DOM**
   - Guardar referencias a elementos frecuentes
   - Mejoraría performance

2. **Event Delegation**
   - Usar un listener en el contenedor padre
   - Mejor manejo de elementos dinámicos

3. **Configuración Global**
   - Sistema de configuración centralizado
   - Facilitar cambios sin editar código

4. **Unit Tests**
   - Tests automatizados con Jest
   - Verificar corrección de funciones

5. **TypeScript**
   - Agregar tipos explícitos
   - Mejorar mantenibilidad

---

**Última actualización:** 26 de mayo de 2026
**Versión:** 1.0.0
**Autor:** Wilbert
