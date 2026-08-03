export const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: '🛍️ VIBRA STORE - REST API Documentation',
    version: '1.0.0',
    description: `
API RESTful para la plataforma E-Commerce **VIBRA STORE**.

### Características Principales:
* 📦 **Catálogo de Productos**: Búsqueda, paginación, filtros de precio y estado de inventario.
* 📋 **Gestión de Órdenes**: Registro y consulta de pedidos en tiempo real.
* 💳 **Pasarelas de Pago**: Integración nativa con **Stripe**, **Mercado Pago**, **PayPal** y **Yape/Simulado (Strategy Pattern)**.
* 🛡️ **Resiliencia**: Fallback automático a datos en memoria cuando la BD MySQL/SQL Server no está activa.
    `,
    contact: {
      name: 'Equipo VIBRA STORE',
    },
  },
  servers: [
    {
      url: 'http://localhost:3333',
      description: 'Servidor Local de Desarrollo',
    },
  ],
  tags: [
    { name: 'Productos', description: 'Operaciones del catálogo e inventario' },
    { name: 'Órdenes', description: 'Gestión de pedidos de compra' },
    { name: 'Pasarelas de Pago', description: 'Checkout con Stripe, Mercado Pago, PayPal y Yape' },
    { name: 'Sistema', description: 'Verificación de estado de la API' },
  ],
  paths: {
    '/': {
      get: {
        tags: ['Sistema'],
        summary: 'Verificación de estado (Health Check)',
        description: 'Retorna un mensaje confirmando que el servidor Express se encuentra activo.',
        responses: {
          '200': {
            description: 'Servidor activo',
            content: {
              'application/json': {
                example: { message: 'Hello API' },
              },
            },
          },
        },
      },
    },
    '/api/products': {
      get: {
        tags: ['Productos'],
        summary: 'Obtener lista de productos paginada con filtros',
        parameters: [
          { name: 'category', in: 'query', schema: { type: 'string' }, description: 'Filtrar por categoría (ej. Electrónica)' },
          { name: 'minPrice', in: 'query', schema: { type: 'number' }, description: 'Precio mínimo' },
          { name: 'maxPrice', in: 'query', schema: { type: 'number' }, description: 'Precio máximo' },
          { name: 'inStock', in: 'query', schema: { type: 'boolean' }, description: 'Filtrar por disponibilidad' },
          { name: 'searchTerm', in: 'query', schema: { type: 'string' }, description: 'Búsqueda por nombre o descripción' },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 }, description: 'Número de página' },
          { name: 'pageSize', in: 'query', schema: { type: 'integer', default: 10 }, description: 'Cantidad de elementos por página' },
        ],
        responses: {
          '200': {
            description: 'Lista de productos paginada',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/PaginatedProductsResponse' },
              },
            },
          },
        },
      },
      post: {
        tags: ['Productos'],
        summary: 'Crear un nuevo producto',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ProductInput' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Producto creado exitosamente',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/SingleProductResponse' },
              },
            },
          },
        },
      },
    },
    '/api/products/categories': {
      get: {
        tags: ['Productos'],
        summary: 'Obtener categorías únicas de productos',
        responses: {
          '200': {
            description: 'Lista de nombres de categorías',
            content: {
              'application/json': {
                example: {
                  success: true,
                  data: ['Electrónica', 'Ropa y Moda', 'Hogar y Cocina', 'Deportes', 'Calzado'],
                },
              },
            },
          },
        },
      },
    },
    '/api/products/{id}': {
      get: {
        tags: ['Productos'],
        summary: 'Obtener un producto por ID',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' }, description: 'ID del producto' },
        ],
        responses: {
          '200': {
            description: 'Detalle del producto',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/SingleProductResponse' },
              },
            },
          },
          '404': {
            description: 'Producto no encontrado',
          },
        },
      },
      put: {
        tags: ['Productos'],
        summary: 'Actualizar un producto existente',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' }, description: 'ID del producto' },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { type: 'object' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Producto actualizado',
          },
          '404': {
            description: 'Producto no encontrado',
          },
        },
      },
      delete: {
        tags: ['Productos'],
        summary: 'Eliminar un producto',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' }, description: 'ID del producto' },
        ],
        responses: {
          '200': {
            description: 'Producto eliminado',
          },
          '404': {
            description: 'Producto no encontrado',
          },
        },
      },
    },
    '/api/orders': {
      get: {
        tags: ['Órdenes'],
        summary: 'Obtener historial de órdenes',
        responses: {
          '200': {
            description: 'Lista de órdenes procesadas',
          },
        },
      },
      post: {
        tags: ['Órdenes'],
        summary: 'Crear orden previa al pago',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  customerName: { type: 'string', example: 'Maria Delgado' },
                  email: { type: 'string', example: 'maria@example.com' },
                  total: { type: 'number', example: 299.99 },
                },
                required: ['total'],
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Orden creada exitosamente',
          },
        },
      },
    },
    '/api/checkout/simulated': {
      post: {
        tags: ['Pasarelas de Pago'],
        summary: 'Pago Simulado / Yape (Strategy Pattern)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  orderId: { type: 'string', example: 'ORD-1722600123456' },
                  method: { type: 'string', example: 'yape' },
                  amount: { type: 'number', example: 299.99 },
                },
                required: ['orderId', 'amount'],
              },
            },
          },
        },
        responses: {
          '200': { description: 'Resultado de la simulación de pago' },
        },
      },
    },
    '/api/checkout/stripe': {
      post: {
        tags: ['Pasarelas de Pago'],
        summary: 'Crear sesión de Checkout en Stripe',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  items: { type: 'array', items: { $ref: '#/components/schemas/CartItem' } },
                  successUrl: { type: 'string' },
                  cancelUrl: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'URL de Stripe Checkout generada' },
        },
      },
    },
    '/api/checkout/stripe/verify': {
      get: {
        tags: ['Pasarelas de Pago'],
        summary: 'Verificar sesión de Stripe Checkout',
        parameters: [
          { name: 'session_id', in: 'query', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': { description: 'Estado de verificación de pago Stripe' },
        },
      },
    },
    '/api/checkout/mercadopago': {
      post: {
        tags: ['Pasarelas de Pago'],
        summary: 'Crear preferencia en Mercado Pago Checkout Pro',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  items: { type: 'array', items: { $ref: '#/components/schemas/CartItem' } },
                  successUrl: { type: 'string' },
                  cancelUrl: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'URL de preferencia de Mercado Pago generada' },
        },
      },
    },
    '/api/checkout/mercadopago/verify': {
      get: {
        tags: ['Pasarelas de Pago'],
        summary: 'Verificar pago de Mercado Pago',
        parameters: [
          { name: 'payment_id', in: 'query', schema: { type: 'string' } },
          { name: 'status', in: 'query', schema: { type: 'string' } },
        ],
        responses: {
          '200': { description: 'Estado del pago en Mercado Pago' },
        },
      },
    },
    '/api/checkout/paypal/create': {
      post: {
        tags: ['Pasarelas de Pago'],
        summary: 'Crear orden en PayPal (API v2)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  items: { type: 'array', items: { $ref: '#/components/schemas/CartItem' } },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'ID de orden PayPal retornado' },
        },
      },
    },
    '/api/checkout/paypal/capture/{id}': {
      post: {
        tags: ['Pasarelas de Pago'],
        summary: 'Capturar orden aprobada en PayPal',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': { description: 'Resultado de captura de pago PayPal' },
        },
      },
    },
  },
  components: {
    schemas: {
      Product: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'prod-1' },
          name: { type: 'string', example: 'Audífonos Inalámbricos Pro' },
          description: { type: 'string', example: 'Cancelación activa de ruido' },
          price: { type: 'number', example: 299.99 },
          category: { type: 'string', example: 'Electrónica' },
          imageUrl: { type: 'string', example: '/assets/images/headphones.jpg' },
          inStock: { type: 'boolean', example: true },
          rating: { type: 'number', example: 4.8 },
          reviewCount: { type: 'integer', example: 124 },
        },
      },
      ProductInput: {
        type: 'object',
        required: ['name', 'price', 'category'],
        properties: {
          name: { type: 'string', example: 'Teclado Mecánico RGB' },
          description: { type: 'string', example: 'Switches Red silenciosos' },
          price: { type: 'number', example: 189.9 },
          category: { type: 'string', example: 'Electrónica' },
          imageUrl: { type: 'string', example: '/assets/images/keyboard.jpg' },
          inStock: { type: 'boolean', example: true },
          rating: { type: 'number', example: 5.0 },
          reviewCount: { type: 'integer', example: 1 },
        },
      },
      CartItem: {
        type: 'object',
        properties: {
          name: { type: 'string', example: 'Audífonos Inalámbricos Pro' },
          price: { type: 'number', example: 299.99 },
          quantity: { type: 'integer', example: 2 },
          imageUrl: { type: 'string', example: 'http://localhost:4200/assets/images/headphones.jpg' },
        },
      },
      PaginatedProductsResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          data: {
            type: 'object',
            properties: {
              items: { type: 'array', items: { $ref: '#/components/schemas/Product' } },
              total: { type: 'integer', example: 15 },
              page: { type: 'integer', example: 1 },
              pageSize: { type: 'integer', example: 10 },
              totalPages: { type: 'integer', example: 2 },
            },
          },
        },
      },
      SingleProductResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          data: { $ref: '#/components/schemas/Product' },
        },
      },
    },
  },
};
