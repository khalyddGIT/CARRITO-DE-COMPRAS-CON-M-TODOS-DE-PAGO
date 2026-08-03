# 🏛️ Arquitectura del Sistema: Frontend y Backend (VIBRA STORE)

Este documento detalla la estructura arquitectónica completa del proyecto **VIBRA STORE**, explicando la división del **Frontend**, el **Backend**, la **Capa de Datos**, las **Librerías Compartidas** y la interacción en el **Monorepo Nx**.

---

## 📐 Visión General de la Arquitectura

```mermaid
graph TD
    subgraph Frontend ["🎨 FRONTEND (React 19 + Vite) - apps/shop"]
        UI[App Layout & Router]
        Cart[Cart Context & Drawer]
        Checkout[Checkout Page - Yape / Tarjeta Demo / Stripe / Mercado Pago / PayPal]
        Admin[Admin Dashboard & Bento Metrics]
        
        subgraph ShopLibs ["Packages Shop"]
            FeatProd["@org/shop-feature-products"]
            FeatDetail["@org/shop-feature-product-detail"]
            SharedUI["@org/shop-shared-ui"]
            ShopData["@org/shop-data"]
        end
    end

    subgraph Shared ["🤝 SHARED MODELS - packages/shared"]
        Models["@org/models (Product, Order, CartItem, Gateway)"]
    end

    subgraph Backend ["⚙️ BACKEND (Express API) - apps/api"]
        ExpressServer["Express API Server (Port 3333)"]
        
        subgraph ApiLibs ["Packages API"]
            ProdService["@org/api-products (Products Service)"]
            DBService["Database Service (SQL Server Pool - mssql)"]
            PayStrategy["Payment Strategies (Strategy Pattern)"]
        end
    end

    subgraph Database ["💾 DATABASE"]
        SQLServer[("SQL Server Database (pedidos, transacciones, productos)")]
    end

    UI --> FeatProd
    UI --> FeatDetail
    UI --> SharedUI
    UI --> Cart
    UI --> Checkout
    UI --> Admin

    FeatProd --> Models
    FeatDetail --> Models
    ShopData --> Models
    
    Checkout --> ExpressServer
    Admin --> ExpressServer
    FeatProd --> ExpressServer

    ExpressServer --> ProdService
    ProdService --> DBService
    ProdService --> PayStrategy
    ProdService --> Models
    DBService --> SQLServer
```

---

## 📁 Estructura Completa de Archivos y Directorios

```
├── apps/                 ──► APLICACIONES EJECUTABLES
│   ├── shop/             ──► [FRONTEND] Aplicación Web de Comercio Electrónico
│   │   ├── public/       ──► Assets públicos (logo.png, yapelogo.png)
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── app.tsx                 ──► Layout principal (Header VIBRA STORE + Dock)
│   │   │   │   ├── app.css                 ──► Estilos de navegación e interfaz general
│   │   │   │   ├── cart-context.tsx        ──► Proveedor global del estado del carrito
│   │   │   │   ├── cart-drawer.tsx         ──► Drawer lateral deslizable del carrito
│   │   │   │   ├── checkout-page.tsx       ──► Checkout en 2 pasos (Visa/MasterCard, Yape QR, etc.)
│   │   │   │   ├── checkout-page.module.css──► Estilos de checkout y recibo de compra en S/
│   │   │   │   ├── admin-page.tsx          ──► Panel de Administración con métricas Bento y modales
│   │   │   │   └── admin-page.module.css   ──► Estilos fluidos del Panel Admin (1380px full width)
│   │   │   ├── components/                 ──► Iconos e ilustraciones SVG (Lock, Zap, Phone, etc.)
│   │   │   ├── styles.css                  ──► Sistema de diseño Vermilion Palette System
│   │   │   └── main.tsx                    ──► Punto de entrada de React
│   │   ├── index.html                      ──► Plantilla HTML principal
│   │   └── vite.config.ts                  ──► Configuración de compilación Vite
│   ├── api/              ──► [BACKEND] Servidor API REST
│   │   └── src/
│   │       └── main.ts                     ──► Servidor Express (Puerto 3333, Endpoints REST)
│   └── shop-e2e/         ──► Suite de pruebas E2E automatizadas con Playwright
│
├── packages/             ──► LIBRERÍAS MODULARES REUTILIZABLES
│   ├── shop/             ──► Módulos del Frontend
│   │   ├── feature-products/        ──► Catálogo de productos, buscador y filtros
│   │   ├── feature-product-detail/  ──► Detalle extendido y selector de stock
│   │   ├── shared-ui/               ──► Tarjetas de producto, spinners y componentes UI
│   │   └── data/                    ──► Acceso a datos del cliente
│   ├── api/              ──► Módulos del Backend
│   │   └── products/                ──► Lógica de productos, servicio SQL Server y Pasarelas de Pago
│   └── shared/           ──► Contratos Compartidos
│       ├── models/                  ──► Interfaces TypeScript compartidas (Product, Order, etc.)
│       └── test-utils/              ──► Utilidades para pruebas unitarias
│
├── script_sistema_web_bd.sql  ──► Script SQL de creación e inicialización de la Base de Datos SQL Server
├── README.md                  ──► Documentación general del repositorio
├── API.md                     ──► Especificación de Endpoints REST
└── ARCHITECTURE.md            ──► Documentación detallada de arquitectura Frontend/Backend
```

---

## 💻 1. Detalles del FRONTEND (`apps/shop`)

El Frontend está desarrollado utilizando **React 19**, **Vite** y **CSS Modules** guiados por el sistema de diseño **Vermilion System**.

### Componentes Clave del Frontend:
1. **Navegación e Identidad (`app.tsx` & `app.css`)**:
   - Muestra la marca **VIBRA STORE** utilizando el logo emblema [`logo.png`](file:///d:/Escritorio/BD%20SISTEMAS/Sistema%20Web%20NX/org/apps/shop/public/logo.png) enmarcado en `.logo-badge` con resplandor luminoso y tipografía estilizada **Space Grotesk** / **Syne**.
   - Menú de navegación flotante estilo macOS Dock en la parte inferior.

2. **Gestión del Carrito (`cart-context.tsx` & `cart-drawer.tsx`)**:
   - `CartProvider`: Mantiene el estado global de los productos agregados, cantidades e importe total.
   - `CartDrawer`: Panel lateral responsivo en **Vermilion 900 Dark Mode** con ajuste de unidades en tiempo real.

3. **Pasarela de Pago Multi-Método en 2 Pasos (`checkout-page.tsx`)**:
   - **Paso 1**: Selección interactiva del método de pago (**Tarjeta de Crédito / Débito**, **Yape QR**, Mercado Pago, Stripe, PayPal).
   - **Paso 2**: 
     - **Tarjeta Demo**: Previsualización 3D con conmutador de marcas (**Visa / MasterCard**), degradados metálicos, autodetección por prefijo (`4` para Visa, `5` para MasterCard) e iconos SVG.
     - **Yape QR**: Tarjeta con temática morada (`#742284`), código QR dinámico, número del destinatario (`987 654 321`) e input centrado para el código de aprobación de 6 dígitos.
     - **Comprobante de Pago Exitoso**: Recibo compacto con ID de transacción, fecha, método de pago e importe total en Soles (S/).

4. **Dashboard Administrativo (`admin-page.tsx`)**:
   - Disposición fluida **Full Width** (`1380px`).
   - Indicador de estado en vivo con **SQL Server**.
   - Red de métricas Bento Grid (Ventas totales, Órdenes procesadas, Inventario activo, Clientes verificados).
   - Barra de búsqueda interactiva y filtros desplegables por Categoría y Pasarela.
   - Modales interactivos para **Agregar Nuevo Producto** y **Editar Producto**.

5. **Sistema de Diseño (`styles.css` & CSS Modules)**:
   - Mapeado estricto a las variables CSS del **Vermilion Color Palette System** (`--vermilion-50` a `--vermilion-950`).

---

## ⚙️ 2. Detalles del BACKEND (`apps/api`)

El Backend consiste en un servidor **Express API** escrito en TypeScript y estructurado en librerías modulares para mantener una alta cohesión y bajo acoplamiento.

### Componentes Clave del Backend:
1. **Servidor REST (`main.ts`)**:
   - Inicializa el servidor Express en el puerto `3333`.
   - Expone rutas RESTful para consultar productos, procesar pagos y gestionar pedidos:
     - `GET /api/products`, `POST /api/products`, `DELETE /api/products/:id`
     - `GET /api/orders`, `POST /api/orders`
     - `POST /api/checkout/simulated` (Tarjeta Demo y Yape QR)
     - `POST /api/checkout/stripe` & `GET /api/checkout/stripe/verify`
     - `POST /api/checkout/mercadopago` & `GET /api/checkout/mercadopago/verify`
     - `POST /api/checkout/paypal/create` & `POST /api/checkout/paypal/capture/:id`

2. **Servicio de Productos y Negocio (`packages/api/products/src/lib/products.service.ts`)**:
   - Encapsula la lógica de consulta y manipulación de productos.
   - Implementa mecanismo de resistencia: Consulta la base de datos SQL Server; si esta no se encuentra activa, retorna datos iniciales en memoria para garantizar que el Frontend siempre funcione sin interrupciones.

3. **Conexión a Base de Datos SQL Server (`packages/api/products/src/lib/database.service.ts`)**:
   - Administra un Pool de conexiones a **Microsoft SQL Server** (`mssql` / `tedious`).
   - Permite la ejecución de transacciones y consultas SQL en las tablas `pedidos`, `transacciones` y `productos` derivadas del script [`script_sistema_web_bd.sql`](file:///d:/Escritorio/BD SISTEMAS/Sistema Web NX/org/script_sistema_web_bd.sql).

4. **Estrategia de Pagos (`packages/api/products/src/lib/payment-strategy.ts`)**:
   - Patrón **Strategy** para procesar transacciones según el proveedor elegido (Yape, Tarjeta Demo, Mercado Pago, Stripe, PayPal).

---

## 🤝 3. Modelos Compartidos (`packages/shared/models`)

Para evitar inconsistencias entre las respuestas de la API y el consumo en los componentes de React, el proyecto cuenta con la librería `@org/models`:

* `Product`: Define ID, nombre, precio, descripción, categoría, URL de imagen y estado de stock.
* `CartItem`: Extiende de `Product` añadiendo la propiedad `quantity`.
* `Order`: Estructura los datos de un pedido procesado (ID de orden, cliente, email, total, método de pago, estado, fecha).
* `PaymentGateway`: Enum de proveedores soportados (`yape`, `mercadopago`, `stripe`, `paypal`, `card`).

---

## 🔄 Flujo de Comunicación Frontend - Backend

1. **Consulta de Catálogo**:
   - `ProductList` (`@org/shop-feature-products`) consume `ProductsService` a través de la API REST (`GET /api/products`).
2. **Agregar al Carrito**:
   - `ProductCard` dispara la acción `addToCart()` manejada por `CartContext` (`apps/shop/src/app/cart-context.tsx`).
3. **Proceso de Pago**:
   - `CheckoutPage` envía la transacción según el método seleccionado (`POST /api/checkout/simulated`, `POST /api/checkout/stripe`, `POST /api/checkout/mercadopago` o `POST /api/checkout/paypal/create`), el backend invoca `PaymentStrategy` y registra la venta en **SQL Server** mediante `DatabaseService`.
4. **Administración**:
   - `AdminPage` consulta el historial completo de ventas registradas (`GET /api/orders`) y permite gestionar el catálogo (`POST /api/products` / `DELETE /api/products/:id`).
