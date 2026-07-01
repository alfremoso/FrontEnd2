# Plan de Desarrollo — InacapVacations

## 1. Objetivo
Aplicación web HTML5/CSS3/Vanilla JS para que INACAP Maipú registre y controle las vacaciones de sus empleados, calculando saldos automáticamente y visualizando los períodos más solicitados mediante gráficos.

## 2. Stack Tecnológico
| Componente | Tecnología |
|---|---|
| Estructura | HTML5 semántico |
| Estilos | CSS3 + Google Fonts (Open Sans) |
| Lógica | Vanilla JavaScript (ES6+) |
| Gráficos | Chart.js v4 (CDN) |
| Persistencia | localStorage |
| Selector fechas | `<input type="date">` nativo |

## 3. Paleta de Colores INACAP
| Color | Código | Uso |
|---|---|---|
| Azul Institucional | `#0B5FFF` | Header, botones primarios, barras activas |
| Azul Oscuro | `#2E5AAC` | Hovers, acentos secundarios |
| Gris Oscuro | `#30313F` | Textos principales, footer |
| Gris Medio | `#6B6C7E` | Textos secundarios, bordes |
| Gris Claro | `#F1F2F5` | Fondos de secciones |
| Blanco | `#FFFFFF` | Fondos principales |
| Rojo (énfasis) | `#DA1414` | Alertas, días agotados |

## 4. Arquitectura de Archivos
```
index.html          → Estructura completa (SPA single-page)
css/
  styles.css        → Todos los estilos (responsivos)
js/
  app.js            → Lógica principal, módulos de datos y UI
```

## 5. Estructura de Datos (localStorage)
```js
config: {
  saldoInicial: 15,
}

empleados: [
  {
    id: "uuid",
    nombre: "Nombre Apellido",
    departamento: "Informática",
    saldoInicial: 15,
    solicitudes: [
      {
        id: "uuid",
        inicio: "2026-01-10",
        termino: "2026-01-20",
        dias: 11,            // calculado automático (días hábiles)
        estado: "aprobado"
      }
    ]
  }
]
```

## 6. Funcionalidades por Módulo

### A. Gestión de Empleados
- Alta empleado: nombre + selector de departamento
- Lista en tabla con nombre, departamento, días tomados, saldo pendiente
- Departamentos: Administración, Informática, Docencia, Mantención, Finanzas
- Filtro por departamento

### B. Registro de Vacaciones
- Seleccionar empleado → botón "Solicitar Vacaciones"
- Modal con fecha inicio, fecha término, cálculo automático de días hábiles
- Validación: saldo suficiente, fecha término > inicio

### C. Dashboard de Saldos
- Saldo inicial configurable (default 15 días)
- Vista detalle por empleado con historial de solicitudes
- Barra de progreso visual de saldo usado vs disponible

### D. Gráfico de Distribución por Período (Chart.js)
- Eje X: meses del año
- Eje Y: cantidad de días solicitados
- Colores por departamento
- Se actualiza automáticamente al registrar vacaciones

## 7. UI / Layout
```
┌─────────────────────────────────────────────────────┐
│ [LOGO]  InacapVacations  —  Sede Maipú              │  ← Header
├─────────────────────────────────────────────────────┤
│  [Saldo Inicial]  [Filtrar por Dpto.]               │  ← Toolbar
├──────────────────────┬──────────────────────────────┤
│  Lista Empleados     │  Detalle / Formulario        │
│  ┌────────────────┐ │  ┌────────────────────────┐   │
│  │ Pérez, B.  INF │ │  │ Saldo: 12/15 días      │   │
│  │ González, M.ADM│ │  │ F. Inicio: [____]      │   │
│  │ ...            │ │  │ F. Término: [____]     │   │
│  └────────────────┘ │  │ [Solicitar]             │   │
│                      │  └────────────────────────┘   │
├──────────────────────┴──────────────────────────────┤
│  📊 Vacaciones por Período (2026)                    │
│  Gráfico de barras Chart.js                          │
├─────────────────────────────────────────────────────┤
│  © 2026 INACAP Maipú                                │
└─────────────────────────────────────────────────────┘
```

## 8. Diseño Responsivo
- Desktop: dos columnas (lista + detalle)
- Tablet/Mobile: una columna, apilado
- Breakpoints: 768px, 1024px

## 9. Datos de Ejemplo (Seed)
6 empleados ficticios en 3 departamentos con solicitudes distribuidas en distintos meses para demostrar el gráfico.

## 10. Mejoras Futuras (v2+)
- Exportar datos a CSV
- Modo administrador con autenticación
- Calendario visual anual por empleado
- Sincronización con API externa
