# 🚀 Guía de Contribución

## Introducción

Esta guía ayudará a los desarrolladores a mantener la calidad del proyecto Dairy Queen según los criterios de Pressman.

## Principios de Calidad

### 1. Corrección ✅
- Todas las nuevas características deben funcionar como se especificó
- Probar en múltiples navegadores
- Verificar en mobile y desktop

### 2. Confiabilidad 🛡️
- Manejar errores apropiadamente
- Validar entrada de datos
- Usar try-catch donde sea necesario

### 3. Eficiencia ⚡
- Evitar loops innecesarios
- Usar CSS transforms en lugar de left/top
- Optimizar selectores CSS

### 4. Integridad 🔒
- No incluir datos sensibles en código
- Validar contra XSS
- Usar rel="noopener" en enlaces externos

### 5. Usabilidad 👥
- Mantener interfaz clara e intuitiva
- Agregar etiquetas ARIA
- Asegurar contraste de colores

### 6. Mantenibilidad 🔧
- Usar nombres descriptivos
- Comentar código complejo
- Seguir patrón BEM en CSS

### 7. Flexibilidad 🎯
- Usar variables CSS
- Crear componentes reutilizables
- Evitar hardcoding

### 8. Testabilidad 🧪
- Funciones pequeñas y testables
- Módulos desacoplados
- Documentar comportamiento esperado

### 9. Portabilidad 🌍
- Compatibilidad con navegadores modernos
- JavaScript vanilla (sin frameworks)
- CSS estándar

### 10. Reusabilidad 📦
- Componentes genéricos
- Clases CSS reutilizables
- Funciones modulares

---

## Estructura del Código

### HTML
```html
<!-- Comentarios descriptivos -->
<section id="seccion-id" role="region" aria-label="Descripción">
  <!-- Usar IDs significativos -->
  <!-- Usar roles ARIA -->
  <!-- Usar aria-label para accesibilidad -->
</section>
```

### CSS
```css
/* ═══════════════════════════════════════════════════════════ */
/* SECCIÓN PRINCIPAL                                           */
/* ═══════════════════════════════════════════════════════════ */

.componente {
  /* Propiedades aquí */
}

/* Usar BEM para nombres */
.componente__elemento {
  /* Elemento dentro del componente */
}

.componente--estado {
  /* Estado del componente */
}
```

### JavaScript
```javascript
/**
 * Descripción de la función
 * @function nombreFuncion
 * @param {tipo} parametro - Descripción
 * @returns {tipo} Descripción del retorno
 */
function nombreFuncion(parametro) {
  try {
    // Código aquí
  } catch (error) {
    console.error('Error:', error);
  }
}
```

---

## Agregar una Nueva Característica

### Paso 1: Planificar
- [ ] Escribir especificación
- [ ] Verificar compatibilidad
- [ ] Evaluar impacto en rendimiento

### Paso 2: Implementar HTML
```html
<!-- En index.html -->
<section id="nueva-seccion" class="reveal" role="region">
  <!-- Contenido semántico -->
  <!-- Incluir ARIA labels -->
</section>
```

### Paso 3: Agregar Estilos
```css
/* En styles.css */
/* ═══════════════════════════════════════════════════════════ */
/* NUEVA SECCIÓN */
/* ═══════════════════════════════════════════════════════════ */

#nueva-seccion {
  /* Estilos */
}

/* Asegurar responsive */
@media (max-width: 900px) {
  #nueva-seccion {
    /* Cambios tablet */
  }
}

@media (max-width: 560px) {
  #nueva-seccion {
    /* Cambios mobile */
  }
}
```

### Paso 4: Agregar Lógica (si necesaria)
```javascript
// En script.js
/**
 * NuevaCaracteristica Module
 * Descripción detallada
 */
const NuevaCaracteristica = (() => {
  function init() {
    // Inicializar
  }
  
  function handleEvent(event) {
    try {
      // Manejar evento
    } catch (error) {
      console.error('Error:', error);
    }
  }
  
  return { init };
})();

// Agregar en AppInit
AppInit.init(); // Ya lo llamará
```

### Paso 5: Documentar
- [ ] Actualizar README.md
- [ ] Actualizar CALIDAD.md
- [ ] Actualizar docs/API.md
- [ ] Agregar comentarios en código

### Paso 6: Probar
- [ ] Probar en Chrome
- [ ] Probar en Firefox
- [ ] Probar en Safari
- [ ] Probar en Mobile
- [ ] Verificar sin JavaScript

---

## Checklist de Calidad

Antes de hacer commit, verificar:

### Corrección
- [ ] Funciona en navegadores soportados
- [ ] No hay errores en consola
- [ ] Funcionamiento probado

### Confiabilidad
- [ ] Manejo de errores implementado
- [ ] Validación de datos
- [ ] Fallbacks para APIs nuevas

### Eficiencia
- [ ] No hay loops infinitos
- [ ] Uso óptimo de recursos
- [ ] Performance aceptable

### Integridad
- [ ] Sin datos sensibles
- [ ] Sin vulnerabilidades XSS
- [ ] HTTPS links cuando sea posible

### Usabilidad
- [ ] Interfaz clara
- [ ] ARIA labels presentes
- [ ] Contraste de colores OK

### Mantenibilidad
- [ ] Nombres descriptivos
- [ ] Comentarios claros
- [ ] Código organizado

### Flexibilidad
- [ ] Usa variables CSS
- [ ] Componentes modulares
- [ ] Fácil de modificar

### Testabilidad
- [ ] Funciones probables
- [ ] Sin dependencias globales
- [ ] Documentado

### Portabilidad
- [ ] Compatible con navegadores
- [ ] Sin dependencias pesadas
- [ ] Funciona offline

### Reusabilidad
- [ ] Componentes genéricos
- [ ] Clases compartidas
- [ ] DRY principle

---

## Patrones Recomendados

### Módulo Pattern
```javascript
const MiModulo = (() => {
  const private = {};
  
  function publicMethod() {
    // Código público
  }
  
  return {
    publicMethod: publicMethod
  };
})();
```

### BEM CSS
```css
.bloque {}
.bloque__elemento {}
.bloque--modificador {}
```

### Variables CSS
```css
:root {
  --color-principal: #C8102E;
  --espacio-base: 1rem;
}

.elemento {
  color: var(--color-principal);
  margin: var(--espacio-base);
}
```

---

## Cómo Reportar Issues

1. Verificar que no exista issue similar
2. Incluir navegador y versión
3. Incluir pasos para reproducir
4. Incluir screenshot si es visual

**Template:**
```
Título: [Categoría] Descripción breve

Descripción:
El problema es...

Pasos para reproducir:
1. Ir a...
2. Hacer click en...
3. Verificar que...

Navegador: Chrome 90
OS: Windows 10

Screenshot:
[adjuntar imagen]
```

---

## Versionado

Seguimos Semantic Versioning:
- `MAJOR.MINOR.PATCH`
- `1.0.0` = v1, release 0, patch 0

### Incrementar:
- **MAJOR**: Cambios incompatibles
- **MINOR**: Nuevas características
- **PATCH**: Bug fixes

---

## Timeline de Desarrollo

1. **Fase 1: Planificación** (1 día)
   - Especificación
   - Diseño

2. **Fase 2: Implementación** (2-3 días)
   - HTML + CSS + JS
   - Documentación

3. **Fase 3: Testing** (1-2 días)
   - Manual testing
   - Cross-browser

4. **Fase 4: Deploy** (1 día)
   - QA final
   - Publicación

---

## Contacto

Para preguntas o sugerencias, contactar al equipo de desarrollo.

---

**Última actualización:** 26 de mayo de 2026
