# Informe de Uso de Inteligencia Artificial

**Proyecto:** InacapVacations — EVA2 FrontEnd  
**Asignatura:** Evaluación 2 — FrontEnd  
**Institución:** INACAP Maipú  
**Idioma del desarrollo:** Español  

---

## 1. Introducción

El presente documento detalla de forma transparente el uso de herramientas de Inteligencia Artificial generativa durante el desarrollo del proyecto **InacapVacations**, una aplicación web para la gestión de vacaciones de empleados. Se especifica en qué etapas se empleó IA, de qué manera, y se aclara que toda decisión final, integración de código, verificación de funcionamiento y validación académica fue realizada exclusivamente por el autor del proyecto.

---

## 2. Herramienta utilizada

- **Asistente:** opencode (modelo deepseek-v4-flash-free)
- **Modalidad de uso:** Asistente conversacional interactivo integrado al entorno de desarrollo, con ejecución directa de comandos y modificación de archivos bajo supervisión del autor.

---

## 3. Etapas donde se utilizó IA

### 3.1. Análisis inicial del proyecto

La IA se utilizó para inspeccionar la estructura del proyecto, leer los archivos existentes y resumir el estado actual del código. Esto permitió al autor tener una visión rápida de la arquitectura (`index.html`, `css/styles.css`, `js/app.js`, `img/`, `plan.md`) sin tener que revisar manualmente cada archivo.

**Alcance:** Lectura y síntesis de la estructura de archivos y contenido.  
**Decisión del autor:** Validar que el resumen coincidiera con el estado real del proyecto.

### 3.2. Ajustes de interfaz (logo y encabezado)

Se solicitó a la IA modificar el tamaño y color del logo institucional, así como el tamaño del texto del encabezado. La IA propuso cambios en:

- `css/styles.css`: altura del logo, tamaño del título y subtítulo, padding del header
- `img/logo.svg`: color del texto "INACAP" y tamaño de fuente interno

**Alcance:** Modificaciones de CSS y SVG bajo instrucciones específicas del autor.  
**Decisión del autor:** Aprobar visualmente cada cambio y solicitar ajustes adicionales (tamaño, alineación, reemplazo de logo).

### 3.3. Mejora de validación de formularios

La IA implementó validaciones avanzadas para cumplir criterios académicos de nivel excelente:

- Validación de nombre (5–80 caracteres, solo letras con acentos y Ñ, sin duplicados)
- Validación de saldo inicial (1–60 días)
- Validación de fechas (término posterior a inicio, días hábiles, saldo suficiente)
- Reemplazo de `alert()` por mensajes de error inline bajo cada campo
- Marcación visual de inputs inválidos (borde rojo)
- Uso de Constraint Validation API (`setCustomValidity()`, atributos `pattern`, `minlength`, `maxlength`)
- Validación en tiempo real mediante eventos `input`/`change`

**Alcance:** Modificaciones en `index.html` (contenedores de error, atributos `novalidate`), `css/styles.css` (clases `.input-error`, `.error-msg`), `js/app.js` (funciones `validarNombre`, `validarSaldo`, `showError`, `clearErrors`).  
**Decisión del autor:** Revisar la lógica de cada validación, confirmar que no se alterara el funcionamiento existente, y verificar que los mensajes de error fueran claros y apropiados.

### 3.4. Mejora de accesibilidad

La IA implementó mejoras de accesibilidad WCAG sin modificar la apariencia visual:

- Roles ARIA (`role="dialog"`, `aria-modal`, `aria-labelledby`, `aria-describedby`) en modales
- `aria-label` descriptivo en botones, canvas y elementos interactivos
- `aria-live="polite"` en paneles de contenido dinámico
- Manejo de foco al abrir/cerrar modales (guardado y restauración)
- Focus trap (Tab/Shift+Tab cíclico dentro del modal)
- Cierre de modal con tecla Escape
- Navegación por teclado en lista de empleados y acciones de eliminación (`tabindex`, `role="button"`, eventos `keydown`)
- Estilos `:focus-visible` para indicadores de foco visibles

**Alcance:** Modificaciones en `index.html`, `css/styles.css` y `js/app.js`.  
**Decisión del autor:** Validar que cada cambio cumpliera con los requisitos de accesibilidad sin romper funcionalidades existentes ni alterar el diseño visual.

### 3.5. Generación de este documento

La IA generó la estructura y redacción inicial de este informe a partir del historial de interacciones de la sesión de desarrollo.

**Alcance:** Redacción del documento.  
**Decisión del autor:** Revisar, corregir y aprobar el contenido final para asegurar que refleje fielmente el proceso real.

---

## 4. Etapas donde NO se utilizó IA

| Etapa | Responsabilidad |
|-------|----------------|
| **Planificación inicial** | El autor definió la arquitectura, los requisitos funcionales y la paleta de colores institucional (documentados en `plan.md`). |
| **Estructura base del proyecto** | El código original (`index.html`, `styles.css`, `app.js`) fue desarrollado por el autor. |
| **Datos semilla y lógica de negocio** | El algoritmo de días hábiles, el cálculo de saldos y la persistencia en localStorage fueron diseñados e implementados por el autor. |
| **Integración de cambios** | Todo código generado por IA fue integrado manualmente, verificado y ajustado por el autor. |
| **Pruebas de funcionamiento** | El autor ejecutó la aplicación, probó cada flujo (crear empleado, solicitar vacaciones, eliminar, filtrar, gráfico) y corrigió cualquier desviación. |
| **Validación académica** | La verificación del cumplimiento de la rúbrica y la decisión final de entrega son responsabilidad exclusiva del autor. |

---

## 5. Declaración del autor

> Declaro que he utilizado inteligencia artificial generativa como herramienta de apoyo durante el desarrollo del proyecto **InacapVacations**. La IA me asistió en tareas específicas de implementación (validaciones, accesibilidad, ajustes de interfaz) bajo mi supervisión directa. Todas las decisiones de diseño, integración de código, pruebas de funcionamiento y validación final fueron realizadas personalmente por mí, asegurando que el producto entregado cumple con los requisitos académicos y funcionales establecidos.

---

## 6. Historial de cambios asistidos por IA

| Fecha | Archivos modificados | Descripción |
|-------|---------------------|-------------|
| 28-06-2026 | `css/styles.css`, `img/logo.svg` | Ajuste de tamaño y color del logo |
| 28-06-2026 | `index.html` | Reemplazo de logo por `Logo2.png` |
| 28-06-2026 | `index.html`, `css/styles.css`, `js/app.js` | Validación de formularios con mensajes inline y Constraint Validation API |
| 28-06-2026 | `index.html`, `css/styles.css`, `js/app.js` | Accesibilidad: ARIA, foco, teclado y focus trap |
| 28-06-2026 | `USO_IA.md` | Generación de este informe |
