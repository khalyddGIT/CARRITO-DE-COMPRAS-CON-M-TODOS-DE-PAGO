# VIBRA STORE — Nx React Monorepo

<p align="center">
  <img src="apps/shop/public/logo.png" alt="VIBRA STORE Logo" width="160" style="border-radius: 14px;" />
</p>

<h3 align="center">Plataforma E-Commerce de Alta Gama impulsada por Nx, React, Vite y TailwindCSS</h3>

---

## 🎨 Sistema Avanzado de Diseño y Paleta de Colores (Vermilion System)

La aplicación **VIBRA STORE** implementa un sistema de diseño visual de nivel *Agency/Pro* anclado estrictamente a la **Paleta Oficial Vermilion** (`--vermilion-50` a `--vermilion-950`):

| Variable | Hex Code | Función / Aplicación en la UI |
| :--- | :--- | :--- |
| `--vermilion-50` | `#fff4ed` | Canvas suave (`--bg-primary`), tarjetas secundarias, luz ambiental radial. |
| `--vermilion-100` | `#ffe5d4` | Bordes sutiles de contenedores (`--border-color`), alertas claras. |
| `--vermilion-200` | `#ffc8a8` | Anillos de enfoque interactivos (`--border-hover`), inputs activos. |
| `--vermilion-300` | `#ffa170` | Scrollbar thumb, placeholders de texto y radio buttons deshabilitados. |
| `--vermilion-400` | `#ff6f37` | Estados hover de botones primarios y acentos dinámicos. |
| `--vermilion-500` | `#ff5722` | **COLOR PRIMARIO CORPORATIVO**: Botones principales, CTA, toggles, badges. |
| `--vermilion-600` | `#f02e06` | Estado Active/Pressed de botones y precios destacados. |
| `--vermilion-700` | `#c71e07` | Encabezados con énfasis (`--text-emphasis`) y títulos de secciones. |
| `--vermilion-800` | `#9e1a0e` | Texto de alerta/error y badges de "Agotado". |
| `--vermilion-900` | `#7f190f` | **Fondos oscuros / Dark Mode**: Header sticky principal, drawer del carrito, panel split de pago. |
| `--vermilion-950` | `#450805` | Máximo contraste en Dark Mode, hovers oscuros profundos. |

### 🚀 Tipografía y Marca
- **Logo Oficial**: Emblema enmarcado en `.logo-badge` con bordes redondeados (`14px`), doble sombra y resplandor luminoso Vermilion.
- **Tipografía de Marca**: Título en fuentes de alto impacto de Google Fonts: **Space Grotesk 900** (para `VIBRA`) y **Syne 900** con gradiente resplandeciente (para `STORE`).

---

## 🛍️ Características Principales del Sistema

### 1. 🏬 Catálogo de Productos y Filtros Avanzados (`@org/shop-feature-products`)
- Buscador interactivo en tiempo real por nombre y descripción.
- Filtros por categoría y ordenamiento por precio (menor a mayor / mayor a menor).
- Grid responsivo con tarjetas de producto elevadas, imágenes con zoom hover y badges de stock.

### 2. 🔍 Vista Detallada de Producto (`@org/shop-feature-product-detail`)
- Tarjeta de presentación de gran tamaño con backdrop blur.
- Selector de cantidad interactivo y botón de compra directa en gradiente Vermilion.
- Estado de disponibilidad dinámico ("En Stock" / "Agotado").

### 3. 🛒 Drawer Lateral del Carrito (`CartDrawer`)
- Despliegue lateral suave con encabezado en **Vermilion 900 Dark Mode**.
- Control de cantidades por producto en tiempo real y cálculo automático de total.
- Acceso directo al checkout en 1-clic.

### 4. 💳 Pasarela de Pago Multi-Método en 2 Pasos (`CheckoutPage`)
- **Paso 1 - Selección de Método de Pago**: Insignias personalizadas para **Yape QR**, **MercadoPago**, **Stripe**, **PayPal** y **Tarjeta de Crédito**.
- **Paso 2 - Panel Split de Pago**:
  - Panel izquierdo estilo *Cosmic 3D Glass* con tarjetas flotantes (Visa / Mastercard) sobre fondo `--vermilion-900` / `--vermilion-950`.
  - Simulación interactiva de código QR para pago instantáneo con **Yape**.

### 5. 🛡️ Panel de Administración y Gestión (`AdminPage`)
- **Bento Metrics Grid**: Tarjetas métricas de Ingresos Totales, Pedidos, Productos en Stock y Clientes Activos.
- **Gestión de Inventario**: Modal para crear nuevos productos, editar información y eliminar elementos.
- **Historial de Pedidos**: Tabla de datos con badges de estado (Completado, Pendiente, En Stock, Agotado).

---

## 📦 Arquitectura del Monorepo (Nx Workspace)

Este proyecto utiliza una arquitectura modular basada en **Nx**:

```
├── apps/
│   ├── shop/           [scope:shop]    - Aplicación e-commerce React 19 + Vite
│   ├── shop-e2e/                       - Pruebas E2E con Playwright
│   └── api/            [scope:api]     - Servidor Backend API Express
├── packages/
│   ├── shop/
│   │   ├── feature-products/        [scope:shop,type:feature] - Catálogo y filtros
│   │   ├── feature-product-detail/  [scope:shop,type:feature] - Detalle del producto
│   │   ├── data/                    [scope:shop,type:data]    - Capa de acceso a datos
│   │   └── shared-ui/               [scope:shop,type:ui]      - Componentes UI compartidos
│   ├── api/
│   │   └── products/    [scope:api]    - Servicio de productos API
│   └── shared/
│       ├── models/      [scope:shared,type:data] - Modelos de datos TypeScript
│       └── test-utils/  [scope:shared]           - Utilidades de prueba compartidas
├── nx.json             - Configuración global de Nx
├── tsconfig.json       - Configuración base de TypeScript
└── eslint.config.mjs   - Reglas de bordes de módulo (Module Boundaries)
```

---

## ⚡ Guía de Inicio Rápido

```bash
# Instalar dependencias
npm install

# Iniciar la aplicación VIBRA STORE (ejecuta automáticamente el backend API en paralelo)
npx nx run @org/shop:serve

# Iniciar el backend API independientemente
npx nx run @org/api:serve

# Compilar todos los proyectos del monorepo
npx nx run-many -t build

# Ejecutar tests unitarios con Vitest
npx nx run-many -t test

# Ejecutar pruebas E2E con Playwright
npx nx run @org/shop-e2e:e2e

# Visualizar el gráfico de dependencias del workspace
npx nx graph
```

---

## 🏷️ Reglas de Bordes de Módulo (Module Boundaries)

| Proyecto | Tags | Permite Importar De |
| :--- | :--- | :--- |
| `shop` | `scope:shop` | `scope:shop`, `scope:shared` |
| `api` | `scope:api` | `scope:api`, `scope:shared` |
| `shop-feature-products` | `scope:shop`, `type:feature` | `scope:shop`, `scope:shared` |
| `shop-feature-product-detail` | `scope:shop`, `type:feature` | `scope:shop`, `scope:shared` |
| `shop-data` | `scope:shop`, `type:data` | `scope:shared` |
| `models` | `scope:shared`, `type:data` | Ninguno (Librería base) |

---

## 📖 Documentación Relacionada

* 📡 **[Documentación Completa de la API REST (API.md)](file:///d:/Escritorio/BD%20SISTEMAS/Sistema%20Web%20NX/org/API.md)**: Especificación detallada de endpoints, parámetros, respuestas y pasarelas de pago.
* 🏛️ **[Arquitectura del Sistema (ARCHITECTURE.md)](file:///d:/Escritorio/BD%20SISTEMAS/Sistema%20Web%20NX/org/ARCHITECTURE.md)**: Guía completa sobre la estructura Frontend, Backend, base de datos y monorepo Nx.

