# 📡 Documentación Técnica de la API REST (VIBRA STORE)

La API Backend del sistema **VIBRA STORE** está construida sobre **Node.js** y **Express** con **TypeScript**, estructurada modularmente en el monorepo Nx (`apps/api`). Proporciona servicios RESTful para el catálogo de productos, gestión de inventario, historial de órdenes y procesamiento de pagos multicanal (Stripe, Mercado Pago, PayPal y pagos simulados/Yape).

---

## 🛠️ Configuración y Entorno

### Servidor
* **URL Base en Desarrollo:** `http://localhost:3333` (configurable mediante variables de entorno)
* **Documentación Interactiva (Swagger UI):** [`http://localhost:3333/docs`](http://localhost:3333/docs)
* **Puerto Predeterminado:** `3333`
* **Formato de Contenido:** `application/json`


### Variables de Entorno (`.env`)

```env
# Servidor Backend
HOST=localhost
PORT=3333

# Base de Datos MySQL
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=sistema_web_bd
DB_PORT=3306

# Credenciales de Pasarelas de Pago
STRIPE_SECRET_KEY=sk_test_...
MERCADO_PAGO_ACCESS_TOKEN=APP_USR-...
PAYPAL_CLIENT_ID=...
PAYPAL_CLIENT_SECRET=...
PAYPAL_MODE=sandbox # sandbox | live
```

---

## 📐 Esquemas de Datos Compartidos (`@org/models`)

Todas las respuestas estructuradas de la API siguen la interfaz `ApiResponse<T>`:

### `ApiResponse<T>`
```typescript
interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}
```

### `PaginatedResponse<T>`
```typescript
interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
```

### `Product`
```typescript
interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  inStock: boolean;
  rating: number;
  reviewCount: number;
}
```

### `Order`
```typescript
interface Order {
  id: string;
  customerName: string;
  email: string;
  total: number;
  status: 'pending' | 'approved' | 'paid' | 'completed' | 'failed' | 'cancelled';
  paymentMethod?: string;
  createdAt?: string;
}
```

---

## 🚀 Endpoints de la API

---

### 1. Estado y Bienvenida

#### `GET /`
Verifica el estado activo del servidor Express.

* **Respuesta Exitosa (200 OK):**
```json
{
  "message": "Hello API"
}
```

---

### 2. Productos y Catálogo (`/api/products`)

#### `GET /api/products`
Obtiene la lista paginada de productos con soporte para filtros opcionales.

* **Parámetros de Consulta (Query Parameters):**
  * `category` *(string, opcional)*: Filtrar por categoría (ej. `"Electrónica"`).
  * `minPrice` *(number, opcional)*: Precio mínimo.
  * `maxPrice` *(number, opcional)*: Precio máximo.
  * `inStock` *(boolean, opcional)*: `"true"` para solo productos disponibles, `"false"` para sin stock.
  * `searchTerm` *(string, opcional)*: Término de búsqueda por nombre o descripción.
  * `page` *(number, opcional, default: `1`)*: Número de página.
  * `pageSize` *(number, opcional, default: `10`)*: Cantidad de elementos por página.

* **Ejemplo de Solicitud:**
  `GET /api/products?category=Electrónica&minPrice=50&page=1&pageSize=5`

* **Respuesta Exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "prod-1",
        "name": "Audífonos Inalámbricos Pro",
        "description": "Cancelación activa de ruido y batería de 30 hrs",
        "price": 299.99,
        "category": "Electrónica",
        "imageUrl": "/assets/images/headphones.jpg",
        "inStock": true,
        "rating": 4.8,
        "reviewCount": 124
      }
    ],
    "total": 1,
    "page": 1,
    "pageSize": 5,
    "totalPages": 1
  }
}
```

---

#### `GET /api/products/categories`
Obtiene el listado completo de categorías disponibles en el sistema.

* **Respuesta Exitosa (200 OK):**
```json
{
  "success": true,
  "data": [
    "Electrónica",
    "Ropa y Moda",
    "Hogar y Cocina",
    "Deportes",
    "Calzado"
  ]
}
```

---

#### `GET /api/products/:id`
Obtiene la información detallada de un producto específico según su ID.

* **Parámetros de Ruta:**
  * `id` *(string, requerido)*: Identificador único del producto.

* **Respuesta Exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "prod-1",
    "name": "Audífonos Inalámbricos Pro",
    "description": "Cancelación activa de ruido y batería de 30 hrs",
    "price": 299.99,
    "category": "Electrónica",
    "imageUrl": "/assets/images/headphones.jpg",
    "inStock": true,
    "rating": 4.8,
    "reviewCount": 124
  }
}
```

* **Respuesta de Error (404 Not Found):**
```json
{
  "success": false,
  "data": null,
  "error": "Product not found"
}
```

---

#### `POST /api/products`
Crea un nuevo producto en el catálogo (utilizado desde el Panel de Administración).

* **Cuerpo de la Solicitud (JSON):**
```json
{
  "name": "Teclado Mecánico RGB",
  "description": "Switches Red silenciosos con retroiluminación per-key",
  "price": 189.90,
  "category": "Electrónica",
  "imageUrl": "/assets/images/keyboard.jpg",
  "inStock": true,
  "rating": 5.0,
  "reviewCount": 1
}
```

* **Respuesta Exitosa (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "prod-1691234567890",
    "name": "Teclado Mecánico RGB",
    "description": "Switches Red silenciosos con retroiluminación per-key",
    "price": 189.90,
    "category": "Electrónica",
    "imageUrl": "/assets/images/keyboard.jpg",
    "inStock": true,
    "rating": 5.0,
    "reviewCount": 1
  }
}
```

---

#### `PUT /api/products/:id`
Actualiza la información de un producto existente.

* **Cuerpo de la Solicitud (JSON):**
```json
{
  "price": 169.90,
  "inStock": false
}
```

* **Respuesta Exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "prod-1",
    "name": "Teclado Mecánico RGB",
    "price": 169.90,
    "inStock": false
  }
}
```

---

#### `DELETE /api/products/:id`
Elimina un producto del sistema por su ID.

* **Respuesta Exitosa (200 OK):**
```json
{
  "success": true,
  "message": "Product deleted successfully"
}
```

---

### 3. Gestión de Órdenes (`/api/orders`)

#### `GET /api/orders`
Obtiene el historial de órdenes registradas en la plataforma.

* **Respuesta Exitosa (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "ORD-1722600000000",
      "customerName": "Juan Pérez",
      "email": "juan.perez@example.com",
      "total": 349.80,
      "status": "completed",
      "paymentMethod": "stripe",
      "createdAt": "2026-08-02T12:00:00.000Z"
    }
  ]
}
```

---

#### `POST /api/orders`
Registra una orden previa al pago.

* **Cuerpo de la Solicitud (JSON):**
```json
{
  "customerName": "Maria Delgado",
  "email": "maria@example.com",
  "total": 299.99
}
```

* **Respuesta Exitosa (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "ORD-1722600123456",
    "customerName": "Maria Delgado",
    "email": "maria@example.com",
    "total": 299.99,
    "status": "pending"
  }
}
```

---

### 4. Pasarelas de Pago (`/api/checkout`)

#### `POST /api/checkout/simulated`
Procesa transacciones mediante el patrón de diseño **PaymentStrategy** (pago simulado en tarjeta o Yape QR).

* **Cuerpo de la Solicitud (JSON):**
```json
{
  "orderId": "ORD-1722600123456",
  "method": "yape",
  "amount": 299.99
}
```

* **Respuesta Exitosa (200 OK):**
```json
{
  "success": true,
  "data": {
    "success": true,
    "transactionId": "SIM-TX-987654321",
    "message": "Pago simulado exitoso mediante Yape",
    "orderId": "ORD-1722600123456"
  }
}
```

---

#### `POST /api/checkout/stripe`
Crea una sesión de Checkout en **Stripe**.

* **Cuerpo de la Solicitud (JSON):**
```json
{
  "items": [
    {
      "name": "Audífonos Inalámbricos Pro",
      "price": 299.99,
      "quantity": 1,
      "imageUrl": "http://localhost:4200/assets/images/headphones.jpg"
    }
  ],
  "successUrl": "http://localhost:4200/checkout?status=success",
  "cancelUrl": "http://localhost:4200/checkout?status=cancel"
}
```

* **Respuesta Exitosa (200 OK):**
```json
{
  "success": true,
  "url": "https://checkout.stripe.com/c/pay/cs_test_a1b2c3d4..."
}
```

---

#### `GET /api/checkout/stripe/verify`
Verifica el estado de una sesión de Stripe Checkout finalizada y registra la orden pagada en la BD.

* **Parámetros de Consulta:**
  * `session_id` *(string, requerido)*: ID de la sesión de Stripe (ej. `cs_test_...`).

* **Respuesta Exitosa (200 OK):**
```json
{
  "success": true,
  "status": "COMPLETED",
  "data": {
    "id": "ORD-STRIPE-cs_test_a1b2c3d4",
    "status": "paid",
    "total": 299.99
  }
}
```

---

#### `POST /api/checkout/mercadopago`
Crea una preferencia de pago en **Mercado Pago Checkout Pro**.

* **Cuerpo de la Solicitud (JSON):**
```json
{
  "items": [
    {
      "name": "Audífonos Inalámbricos Pro",
      "price": 299.99,
      "quantity": 1,
      "imageUrl": "http://localhost:4200/assets/images/headphones.jpg"
    }
  ],
  "successUrl": "http://localhost:4200/checkout?status=success",
  "cancelUrl": "http://localhost:4200/checkout?status=cancel"
}
```

* **Respuesta Exitosa (200 OK):**
```json
{
  "success": true,
  "url": "https://www.mercadopago.com.pe/checkout/v1/redirect?pref_id=..."
}
```

---

#### `GET /api/checkout/mercadopago/verify`
Verifica el estado del pago recibido desde Mercado Pago.

* **Parámetros de Consulta:**
  * `payment_id` / `collection_id` / `preference_id` *(string, opcional)*.
  * `collection_status` / `status` *(string, opcional)*.

* **Respuesta Exitosa (200 OK):**
```json
{
  "success": true,
  "status": "COMPLETED",
  "data": {
    "id": "ORD-MP-123456789",
    "status": "approved",
    "total": 299.99
  }
}
```

---

#### `POST /api/checkout/paypal/create`
Genera una orden de pago mediante la API REST de **PayPal (v2)**.

* **Cuerpo de la Solicitud (JSON):**
```json
{
  "items": [
    {
      "name": "Audífonos Inalámbricos Pro",
      "price": 299.99,
      "quantity": 1
    }
  ]
}
```

* **Respuesta Exitosa (200 OK):**
```json
{
  "success": true,
  "id": "5O190127TN364715T"
}
```

---

#### `POST /api/checkout/paypal/capture/:id`
Captura una orden aprobada por el usuario en PayPal y guarda la transacción en la base de datos.

* **Parámetros de Ruta:**
  * `id` *(string, requerido)*: ID de la orden de PayPal.

* **Respuesta Exitosa (200 OK):**
```json
{
  "success": true,
  "status": "COMPLETED"
}
```

---

## 🛡️ Mecanismo de Resiliencia (Fallback en Memoria)

La API cuenta con una arquitectura tolerante a fallos (`ProductsService`):
1. **Intento de Conexión a Base de Datos:** Consulta el pool de conexiones MySQL/SQL Server.
2. **Resguardo Automático (Fallback):** En caso de que el servicio MySQL no se encuentre en ejecución o exista un fallo de red, la API conmuta automáticamente a un almacén de datos simulado en memoria (`mockProducts`).
3. **Garantía de Disponibilidad:** El Frontend en React (`apps/shop`) nunca experimentará caídas ni errores fatales por indisponibilidad de la base de datos.

---

## 🌐 Configuración CORS

El servidor Express tiene configurados los encabezados de intercambio de recursos de origen cruzado (CORS):
```http
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
Access-Control-Allow-Headers: Origin, X-Requested-With, Content-Type, Accept
```
