import { Product, ProductFilter } from '@org/models';
import { DatabaseService } from './database.service';
import {
  MetodoPagoStrategy,
  PagoTarjetaSimuladoStrategy,
  PagoYapeSimuladoStrategy,
  PaymentContext,
} from './payment-strategy';

export class ProductsService {
  private products: Product[] = [
    {
      id: '1',
      name: 'Auriculares Inalámbricos Bluetooth',
      description:
        'Auriculares inalámbricos de calidad premium con cancelación activa de ruido, duración de batería de 30 horas y sonido superior.',
      price: 199.99,
      category: 'Electrónica',
      imageUrl:
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
      inStock: true,
      rating: 4.5,
      reviewCount: 234,
    },
    {
      id: '2',
      name: 'Reloj Inteligente Pro',
      description:
        'Seguimiento avanzado de actividad física, monitoreo de frecuencia cardíaca, GPS integrado y notificaciones inteligentes con un diseño elegante.',
      price: 349.99,
      category: 'Electrónica',
      imageUrl:
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
      inStock: true,
      rating: 4.3,
      reviewCount: 189,
    },
    {
      id: '3',
      name: 'Camiseta de Algodón Orgánico',
      description:
        'Camiseta de algodón orgánico cómoda y sostenible, ideal para el uso diario.',
      price: 29.99,
      category: 'Ropa',
      imageUrl:
        'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500',
      inStock: false,
      rating: 4.7,
      reviewCount: 92,
    },
    {
      id: '4',
      name: 'Botella de Agua de Acero Inoxidable',
      description:
        'Botella de agua térmica con aislamiento de doble pared que mantiene tus bebidas frías por 24 horas o calientes por 12 horas.',
      price: 24.99,
      category: 'Hogar y Cocina',
      imageUrl:
        'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500',
      inStock: true,
      rating: 4.6,
      reviewCount: 412,
    },
    {
      id: '5',
      name: 'Esterilla de Yoga Premium',
      description:
        'Esterilla de yoga antideslizante y ecológica con amortiguación adicional para una práctica cómoda y segura.',
      price: 45.99,
      category: 'Deportes',
      imageUrl:
        'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=500',
      inStock: true,
      rating: 4.4,
      reviewCount: 156,
    },
    {
      id: '6',
      name: 'Cargador Portátil 20000mAh',
      description:
        'Batería externa de alta capacidad con carga rápida y múltiples puertos USB para tus dispositivos.',
      price: 59.99,
      category: 'Electrónica',
      imageUrl:
        'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=500',
      inStock: true,
      rating: 4.2,
      reviewCount: 298,
    },
    {
      id: '7',
      name: 'Zapatillas de Running Elite',
      description:
        'Zapatillas profesionales de running con amortiguación avanzada y malla transpirable de alta resistencia.',
      price: 129.99,
      category: 'Deportes',
      imageUrl:
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
      inStock: true,
      rating: 4.8,
      reviewCount: 523,
    },
    {
      id: '8',
      name: 'Cafetera Deluxe',
      description:
        'Cafetera programable con jarra térmica de acero inoxidable y selector de intensidad del café.',
      price: 89.99,
      category: 'Hogar y Cocina',
      imageUrl:
        'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=500',
      inStock: false,
      rating: 4.1,
      reviewCount: 167,
    },
    {
      id: '9',
      name: 'Mochila Explorador Urbano',
      description:
        'Mochila resistente y estilizada con compartimento acolchado para portátil y múltiples organizadores internos.',
      price: 79.99,
      category: 'Accesorios',
      imageUrl:
        'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500',
      inStock: true,
      rating: 4.5,
      reviewCount: 201,
    },
    {
      id: '10',
      name: 'Teclado y Ratón Inalámbricos',
      description:
        'Combo ergonómico de teclado y ratón inalámbricos de alta precisión con gran autonomía de batería.',
      price: 69.99,
      category: 'Electrónica',
      imageUrl:
        'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500',
      inStock: true,
      rating: 4.3,
      reviewCount: 145,
    },
    {
      id: '11',
      name: 'Gafas de Sol Polarizadas',
      description:
        'Gafas de sol polarizadas con protección UV de alta gama y diseño de montura clásica.',
      price: 149.99,
      category: 'Accesorios',
      imageUrl:
        'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500',
      inStock: true,
      rating: 4.6,
      reviewCount: 89,
    },
    {
      id: '12',
      name: 'Lámpara de Escritorio LED',
      description:
        'Lámpara LED de escritorio ajustable con panel de control táctil y múltiples niveles de temperatura de color y brillo.',
      price: 39.99,
      category: 'Hogar y Cocina',
      imageUrl:
        'https://images.unsplash.com/photo-1565306257569-4eb0e3c41b24?w=500',
      inStock: true,
      rating: 4.4,
      reviewCount: 276,
    },
  ];

  constructor() {
    this.fetchFromApi();
  }

  private async fetchWithTimeout(url: string, timeoutMs = 3500): Promise<Response> {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(id);
      return response;
    } catch (err) {
      clearTimeout(id);
      throw err;
    }
  }

  private async fetchFromApi() {
    const categoryMap: { [key: string]: string } = {
      'clothes': 'Ropa',
      'clothing': 'Ropa',
      'home & kitchen': 'Hogar y Cocina',
      'home': 'Hogar y Cocina',
      'kitchen': 'Hogar y Cocina',
      'sports': 'Deportes',
      'sport': 'Deportes',
      'electronics': 'Electrónica',
      'electronic': 'Electrónica',
      'accessories': 'Accesorios',
      'accessory': 'Accesorios',
      'shoes': 'Calzado',
      'shoe': 'Calzado',
      'furniture': 'Muebles',
      'toys': 'Juguetes',
      'books': 'Libros',
      'beauty': 'Belleza',
      'cosmetics': 'Belleza',
      "men's clothing": 'Ropa de Hombre',
      "women's clothing": 'Ropa de Mujer',
      'jewelery': 'Joyería',
      'jewelry': 'Joyería',
      'miscellaneous': 'Otros',
      'others': 'Otros',
      'general': 'General',
      'nuevo': 'Nuevos'
    };

    // 1. Intentar con Escuelajs API (API principal)
    try {
      console.log('Attempting to fetch products from Escuelajs API (Primary)...');
      const res = await this.fetchWithTimeout('https://api.escuelajs.co/api/v1/products', 3500);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          this.products = data.map((item: any) => {
            let imageUrl = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500';
            if (Array.isArray(item.images) && item.images.length > 0) {
              let rawImg = item.images[0];
              if (typeof rawImg === 'string') {
                rawImg = rawImg.trim();
                if (rawImg.startsWith('["') && rawImg.endsWith('"]')) {
                  try {
                    const parsed = JSON.parse(rawImg);
                    if (Array.isArray(parsed) && parsed.length > 0) {
                      rawImg = parsed[0];
                    }
                  } catch {
                    // ignore
                  }
                }
                if (rawImg.startsWith('["')) {
                  rawImg = rawImg.replace(/^\["/, '').replace(/"\]$/, '').replace(/"/g, '');
                }
                rawImg = rawImg.replace(/[\[\]"]/g, '').trim();
              }
              imageUrl = rawImg || imageUrl;
            }

            const rawCategory = (item.category && item.category.name) || 'General';
            const mappedCategory = categoryMap[rawCategory.toLowerCase()] || rawCategory;

            return {
              id: String(item.id),
              name: item.title || 'Premium Product',
              description: item.description || 'No description available for this premium product.',
              price: typeof item.price === 'number' && item.price > 0 ? item.price : 49.99,
              category: mappedCategory,
              imageUrl: imageUrl,
              inStock: true,
              rating: Number((4.0 + Math.random() * 1.0).toFixed(1)),
              reviewCount: Math.floor(Math.random() * 400) + 12,
            };
          });
          console.log(`[ProductsService] Successfully loaded ${this.products.length} products from Escuelajs API.`);
          return;
        }
      }
    } catch (err) {
      console.warn('[ProductsService] Escuelajs API timed out or failed. Trying FakeStoreAPI alternative...');
    }

    // 2. Intentar con FakeStoreAPI (Espejo de contingencia)
    try {
      console.log('Attempting to fetch products from FakeStoreAPI (Fallback Mirror)...');
      const res = await this.fetchWithTimeout('https://fakestoreapi.com/products', 3500);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          this.products = data.map((item: any) => {
            const rawCategory = item.category || 'General';
            const mappedCategory = categoryMap[rawCategory.toLowerCase()] || rawCategory;

            return {
              id: String(item.id),
              name: item.title || 'Premium Product',
              description: item.description || 'No description available for this premium product.',
              price: typeof item.price === 'number' && item.price > 0 ? item.price : 39.99,
              category: mappedCategory,
              imageUrl: item.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
              inStock: true,
              rating: item.rating?.rate ? Number(item.rating.rate) : Number((4.0 + Math.random() * 1.0).toFixed(1)),
              reviewCount: item.rating?.count ? Number(item.rating.count) : Math.floor(Math.random() * 150) + 10,
            };
          });
          console.log(`[ProductsService] Successfully loaded ${this.products.length} products from FakeStoreAPI Mirror.`);
          return;
        }
      }
    } catch (err) {
      console.warn('[ProductsService] FakeStoreAPI alternative failed. Falling back to local offline mock database.');
    }

    // 3. Fallback de base de datos local
    console.log('[ProductsService] Running with local mock database (12 items loaded).');
  }

  getProducts(filter?: ProductFilter, page = 1, pageSize = 10) {
    let filteredProducts = [...this.products];

    // Apply filters
    if (filter) {
      if (filter.category) {
        filteredProducts = filteredProducts.filter(
          (p) => p.category === filter.category,
        );
      }
      if (filter.minPrice !== undefined) {
        const minPrice = filter.minPrice;
        filteredProducts = filteredProducts.filter((p) => p.price >= minPrice);
      }
      if (filter.maxPrice !== undefined) {
        const maxPrice = filter.maxPrice;
        filteredProducts = filteredProducts.filter((p) => p.price <= maxPrice);
      }
      if (filter.inStock !== undefined) {
        filteredProducts = filteredProducts.filter(
          (p) => p.inStock === filter.inStock,
        );
      }
      if (filter.searchTerm) {
        const searchLower = filter.searchTerm.toLowerCase();
        filteredProducts = filteredProducts.filter(
          (p) =>
            p.name.toLowerCase().includes(searchLower) ||
            p.description.toLowerCase().includes(searchLower) ||
            p.category.toLowerCase().includes(searchLower),
        );
      }
    }

    // Calculate pagination
    const total = filteredProducts.length;
    const totalPages = Math.ceil(total / pageSize);
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const items = filteredProducts.slice(startIndex, endIndex);

    return {
      items,
      total,
      page,
      pageSize,
      totalPages,
    };
  }

  getProductById(id: string): Product | undefined {
    return this.products.find((p) => p.id === id);
  }

  getCategories(): string[] {
    const categories = new Set(this.products.map((p) => p.category));
    return Array.from(categories).sort();
  }

  // CRUD REST Operations
  async createProduct(productData: Partial<Product>): Promise<Product> {
    const newProduct: Product = {
      id: String(Date.now()),
      name: productData.name || 'Nuevo Producto',
      description: productData.description || '',
      price: typeof productData.price === 'number' ? productData.price : 0,
      category: productData.category || 'General',
      imageUrl: productData.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
      inStock: productData.inStock !== undefined ? productData.inStock : true,
      rating: 5.0,
      reviewCount: 1,
    };

    this.products.unshift(newProduct);

    // Sync to SQL Server if connected
    const pool = await DatabaseService.getConnection();
    if (pool) {
      try {
        await pool.request()
          .input('id', newProduct.id)
          .input('nombre', newProduct.name)
          .input('descripcion', newProduct.description)
          .input('precio', newProduct.price)
          .input('categoria', newProduct.category)
          .input('imagen_url', newProduct.imageUrl)
          .input('en_stock', newProduct.inStock ? 1 : 0)
          .query(`
            INSERT INTO productos (id, nombre, descripcion, precio, categoria, imagen_url, en_stock)
            VALUES (@id, @nombre, @descripcion, @precio, @categoria, @imagen_url, @en_stock)
          `);
      } catch (err: any) {
        console.error('[SQLServer] Inserción de producto falló:', err.message);
      }
    }

    return newProduct;
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | null> {
    const index = this.products.findIndex((p) => p.id === id);
    if (index === -1) return null;

    this.products[index] = { ...this.products[index], ...updates };
    const updated = this.products[index];

    // Sync to SQL Server if connected
    const pool = await DatabaseService.getConnection();
    if (pool) {
      try {
        await pool.request()
          .input('id', updated.id)
          .input('nombre', updated.name)
          .input('precio', updated.price)
          .input('categoria', updated.category)
          .input('en_stock', updated.inStock ? 1 : 0)
          .query(`
            UPDATE productos SET nombre = @nombre, precio = @precio, categoria = @categoria, en_stock = @en_stock
            WHERE id = @id
          `);
      } catch (err: any) {
        console.error('[SQLServer] Actualización de producto falló:', err.message);
      }
    }

    return updated;
  }

  async deleteProduct(id: string): Promise<boolean> {
    const initialLen = this.products.length;
    this.products = this.products.filter((p) => p.id !== id);
    const success = this.products.length < initialLen;

    if (success) {
      const pool = await DatabaseService.getConnection();
      if (pool) {
        try {
          await pool.request().input('id', id).query('DELETE FROM productos WHERE id = @id');
        } catch (err: any) {
          console.error('[SQLServer] Eliminación de producto falló:', err.message);
        }
      }
    }

    return success;
  }

  private localOrders: any[] = [];

  // Pre-payment Order Registration
  async createOrder(orderData: { customerName?: string; email?: string; total: number }) {
    const orderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    const status = 'PENDIENTE';

    const orderObj = {
      id: orderId,
      customerName: orderData.customerName || 'Cliente Anónimo',
      email: orderData.email || 'cliente@ejemplo.com',
      total: orderData.total,
      status,
      gateway: 'Pendiente',
      date: new Date().toISOString(),
    };
    this.localOrders.unshift(orderObj);

    // Sync Order to SQL Server if connected
    const pool = await DatabaseService.getConnection();
    if (pool) {
      try {
        await pool.request()
          .input('id', orderId)
          .input('cliente_nombre', orderData.customerName || 'Cliente Anónimo')
          .input('email', orderData.email || 'cliente@ejemplo.com')
          .input('total', orderData.total)
          .input('estado', status)
          .query(`
            INSERT INTO pedidos (id, cliente_nombre, email, total, estado)
            VALUES (@id, @cliente_nombre, @email, @total, @estado)
          `);
        console.log(`[SQLServer] Pedido ${orderId} guardado exitosamente en SQL Server.`);
      } catch (err: any) {
        console.error('[SQLServer] Registro de pedido falló en BD:', err.message);
      }
    }

    return {
      orderId,
      status,
      total: orderData.total,
    };
  }

  // Strategy Pattern Simulated Payment Execution
  async processSimulatedPayment(
    orderId: string,
    method: 'simulated_card' | 'simulated_yape',
    amount: number
  ) {
    let strategy: MetodoPagoStrategy;
    if (method === 'simulated_yape') {
      strategy = new PagoYapeSimuladoStrategy();
    } else {
      strategy = new PagoTarjetaSimuladoStrategy();
    }

    const context = new PaymentContext(strategy);
    const result = await context.ejecutarPago(orderId, amount);

    // Update in-memory local fallback
    const existing = this.localOrders.find((o) => o.id === orderId);
    if (existing) {
      existing.status = result.status;
      existing.gateway = result.gateway;
    }

    // Save transaction & update order status in SQL Server if connected
    const pool = await DatabaseService.getConnection();
    if (pool) {
      try {
        await pool.request()
          .input('id', `TX-REC-${Date.now()}`)
          .input('pedido_id', result.orderId)
          .input('pasarela', result.gateway)
          .input('transaccion_id', result.transaction_id)
          .input('monto', result.amount)
          .input('estado', result.status)
          .query(`
            INSERT INTO transacciones (id, pedido_id, pasarela, transaccion_id, monto, estado)
            VALUES (@id, @pedido_id, @pasarela, @transaccion_id, @monto, @estado);

            UPDATE pedidos SET estado = @estado WHERE id = @pedido_id;
          `);
        console.log(`[SQLServer] Transacción ${result.transaction_id} guardada exitosamente en SQL Server.`);
      } catch (err: any) {
        console.error('[SQLServer] Registro de transacción falló en BD:', err.message);
      }
    }

    return result;
  }

  // Generic / PayPal Payment Registration
  async registerPaypalOrder(data: {
    paypalOrderId: string;
    customerName?: string;
    email?: string;
    total: number;
    status: string;
  }) {
    let gateway = 'PayPal';
    let prefix = 'ORD-PP-';
    if (data.paypalOrderId?.includes('YAPE')) {
      gateway = 'Yape';
      prefix = 'ORD-YAPE-';
    } else if (data.paypalOrderId?.includes('CARD')) {
      gateway = 'Tarjeta Demo';
      prefix = 'ORD-CARD-';
    } else if (data.paypalOrderId?.includes('ST')) {
      gateway = 'Stripe';
      prefix = 'ORD-ST-';
    } else if (data.paypalOrderId?.includes('MP')) {
      gateway = 'Mercado Pago';
      prefix = 'ORD-MP-';
    }

    const orderId = `${prefix}${Math.floor(1000 + Math.random() * 9000)}`;
    const isSuccess = data.status === 'COMPLETED' || data.status === 'APPROVED' || data.status === 'PAGADO' || data.status === 'approved';
    const dbStatus = isSuccess ? 'PAGADO' : 'PENDIENTE';

    const orderObj = {
      id: orderId,
      customerName: data.customerName || 'Cliente Registrado',
      email: data.email || 'cliente@ejemplo.com',
      total: data.total,
      status: dbStatus,
      gateway,
      date: new Date().toISOString(),
    };
    this.localOrders.unshift(orderObj);

    // Sync Order & Transaction to SQL Server if connected
    const pool = await DatabaseService.getConnection();
    if (pool) {
      try {
        const txId = `TX-${gateway.replace(/\s+/g, '').toUpperCase()}-${data.paypalOrderId || Date.now()}`;
        await pool.request()
          .input('id', orderId)
          .input('cliente_nombre', orderObj.customerName)
          .input('email', orderObj.email)
          .input('total', data.total)
          .input('estado', dbStatus)
          .query(`
            IF NOT EXISTS (SELECT * FROM pedidos WHERE id = @id)
            BEGIN
              INSERT INTO pedidos (id, cliente_nombre, email, total, estado)
              VALUES (@id, @cliente_nombre, @email, @total, @estado);
            END
          `);

        await pool.request()
          .input('tx_id', `TX-REC-${Date.now()}`)
          .input('pedido_id', orderId)
          .input('pasarela', gateway)
          .input('transaccion_id', txId)
          .input('monto', data.total)
          .input('estado', dbStatus)
          .query(`
            INSERT INTO transacciones (id, pedido_id, pasarela, transaccion_id, monto, estado)
            VALUES (@tx_id, @pedido_id, @pasarela, @transaccion_id, @monto, @estado);
          `);

        console.log(`[SQLServer] Pedido ${gateway} ${orderId} registrado con estado ${dbStatus} y monto ${data.total}`);
      } catch (err: any) {
        console.error(`[SQLServer] Registro de pedido ${gateway} falló en BD:`, err.message);
      }
    }

    return orderObj;
  }


  // Stripe Payment Registration
  async registerStripeOrder(data: {
    sessionId: string;
    customerName?: string;
    email?: string;
    total: number;
    status: string;
  }) {
    const orderId = `ORD-ST-${Math.floor(1000 + Math.random() * 9000)}`;
    const isSuccess = data.status === 'paid' || data.status === 'complete' || data.status === 'COMPLETED';
    const dbStatus = isSuccess ? 'PAGADO' : 'PENDIENTE';
    const gateway = 'Stripe';

    const orderObj = {
      id: orderId,
      customerName: data.customerName || 'Cliente Stripe',
      email: data.email || 'cliente_stripe@ejemplo.com',
      total: data.total,
      status: dbStatus,
      gateway,
      date: new Date().toISOString(),
    };
    this.localOrders.unshift(orderObj);

    // Sync Order & Transaction to SQL Server if connected
    const pool = await DatabaseService.getConnection();
    if (pool) {
      try {
        const txId = `TX-ST-${data.sessionId || Date.now()}`;
        await pool.request()
          .input('id', orderId)
          .input('cliente_nombre', orderObj.customerName)
          .input('email', orderObj.email)
          .input('total', data.total)
          .input('estado', dbStatus)
          .query(`
            IF NOT EXISTS (SELECT * FROM pedidos WHERE id = @id)
            BEGIN
              INSERT INTO pedidos (id, cliente_nombre, email, total, estado)
              VALUES (@id, @cliente_nombre, @email, @total, @estado);
            END
          `);

        await pool.request()
          .input('tx_id', `TX-REC-${Date.now()}`)
          .input('pedido_id', orderId)
          .input('pasarela', gateway)
          .input('transaccion_id', txId)
          .input('monto', data.total)
          .input('estado', dbStatus)
          .query(`
            INSERT INTO transacciones (id, pedido_id, pasarela, transaccion_id, monto, estado)
            VALUES (@tx_id, @pedido_id, @pasarela, @transaccion_id, @monto, @estado);
          `);

        console.log(`[SQLServer] Pedido Stripe ${orderId} (TX: ${txId}) guardado exitosamente en BD con estado ${dbStatus}.`);
      } catch (err: any) {
        console.error('[SQLServer] Registro de pedido Stripe falló en BD:', err.message);
      }
    }

    return orderObj;
  }

  // Mercado Pago Payment Registration
  async registerMercadoPagoOrder(data: {
    paymentId: string;
    customerName?: string;
    email?: string;
    total: number;
    status: string;
  }) {
    const orderId = `ORD-MP-${Math.floor(1000 + Math.random() * 9000)}`;
    const isSuccess = data.status === 'approved' || data.status === 'PAGADO' || data.status === 'COMPLETED';
    const dbStatus = isSuccess ? 'PAGADO' : 'PENDIENTE';
    const gateway = 'Mercado Pago';

    const orderObj = {
      id: orderId,
      customerName: data.customerName || 'Cliente Mercado Pago',
      email: data.email || 'cliente_mp@ejemplo.com',
      total: data.total,
      status: dbStatus,
      gateway,
      date: new Date().toISOString(),
    };
    this.localOrders.unshift(orderObj);

    // Sync Order & Transaction to SQL Server if connected
    const pool = await DatabaseService.getConnection();
    if (pool) {
      try {
        const txId = `TX-MP-${data.paymentId || Date.now()}`;
        await pool.request()
          .input('id', orderId)
          .input('cliente_nombre', orderObj.customerName)
          .input('email', orderObj.email)
          .input('total', data.total)
          .input('estado', dbStatus)
          .query(`
            IF NOT EXISTS (SELECT * FROM pedidos WHERE id = @id)
            BEGIN
              INSERT INTO pedidos (id, cliente_nombre, email, total, estado)
              VALUES (@id, @cliente_nombre, @email, @total, @estado);
            END
            ELSE
            BEGIN
              UPDATE pedidos SET estado = @estado WHERE id = @id;
            END
          `);

        await pool.request()
          .input('tx_id', `TX-REC-${Date.now()}`)
          .input('pedido_id', orderId)
          .input('pasarela', gateway)
          .input('transaccion_id', txId)
          .input('monto', data.total)
          .input('estado', dbStatus)
          .query(`
            IF NOT EXISTS (SELECT * FROM transacciones WHERE transaccion_id = @transaccion_id)
            BEGIN
              INSERT INTO transacciones (id, pedido_id, pasarela, transaccion_id, monto, estado)
              VALUES (@tx_id, @pedido_id, @pasarela, @transaccion_id, @monto, @estado);
            END
            ELSE
            BEGIN
              UPDATE transacciones SET estado = @estado, pasarela = @pasarela WHERE transaccion_id = @transaccion_id;
            END
          `);

        console.log(`[SQLServer] Pedido Mercado Pago ${orderId} (TX: ${txId}) guardado exitosamente en BD con estado ${dbStatus}.`);
      } catch (err: any) {
        console.error('[SQLServer] Registro de pedido Mercado Pago falló en BD:', err.message);
      }
    }

    return orderObj;
  }

  async createPendingMercadoPagoOrder(data: { total: number; customerName?: string; email?: string }) {
    const orderId = `ORD-MP-${Math.floor(1000 + Math.random() * 9000)}`;
    const gateway = 'Mercado Pago';
    const status = 'PENDIENTE';

    const orderObj = {
      id: orderId,
      customerName: data.customerName || 'Cliente Registrado',
      email: data.email || 'cliente@tienda.com',
      total: data.total,
      status,
      gateway,
      date: new Date().toISOString(),
    };
    this.localOrders.unshift(orderObj);

    const pool = await DatabaseService.getConnection();
    if (pool) {
      try {
        const txId = `TX-MP-PREF-${Date.now()}`;
        await pool.request()
          .input('id', orderId)
          .input('cliente_nombre', orderObj.customerName)
          .input('email', orderObj.email)
          .input('total', data.total)
          .input('estado', status)
          .query(`
            INSERT INTO pedidos (id, cliente_nombre, email, total, estado)
            VALUES (@id, @cliente_nombre, @email, @total, @estado);
          `);

        await pool.request()
          .input('tx_id', `TX-REC-${Date.now()}`)
          .input('pedido_id', orderId)
          .input('pasarela', gateway)
          .input('transaccion_id', txId)
          .input('monto', data.total)
          .input('estado', status)
          .query(`
            INSERT INTO transacciones (id, pedido_id, pasarela, transaccion_id, monto, estado)
            VALUES (@tx_id, @pedido_id, @pasarela, @transaccion_id, @monto, @estado);
          `);
      } catch (err: any) {
        console.error('[SQLServer] Creación de orden pendiente MP falló:', err.message);
      }
    }
    return orderObj;
  }




  // Retrieve all registered orders from SQL Server
  async getOrders() {
    const pool = await DatabaseService.getConnection();
    if (pool) {
      try {
        // Auto-sync pending Mercado Pago orders with Mercado Pago API
        const mpToken = process.env.MERCADO_PAGO_ACCESS_TOKEN || 'APP_USR-7927674272861815-072117-053cc5eb44ed7d360b52cfdd07dc8fe7-3559407712';
        if (mpToken && !mpToken.includes('reemplazar')) {
          try {
            const mpRes = await fetch('https://api.mercadopago.com/v1/payments/search?sort=date_created&criteria=desc&limit=10', {
              headers: { 'Authorization': `Bearer ${mpToken}` }
            });
            if (mpRes.ok) {
              const mpData = await mpRes.json() as any;
              const results = mpData.results || [];
              const approvedPayments = results.filter((r: any) => r.status === 'approved');
              if (approvedPayments.length > 0) {
                await pool.request().query(`
                  UPDATE pedidos SET estado = 'PAGADO' WHERE estado = 'PENDIENTE' AND (id LIKE 'ORD-MP-%' OR id IN (SELECT pedido_id FROM transacciones WHERE pasarela = 'Mercado Pago'));
                  UPDATE transacciones SET estado = 'PAGADO', pasarela = 'Mercado Pago' WHERE estado = 'PENDIENTE' AND (pasarela = 'Mercado Pago' OR pedido_id LIKE 'ORD-MP-%');
                `);
              }
            }
          } catch (syncErr) {
            console.warn('[MercadoPago] Auto-sync warning:', syncErr);
          }
        }

        const res = await pool.request().query(`
          SELECT p.id, p.cliente_nombre as customerName, p.email, p.total, p.estado as status, p.fecha_creacion as date,
                 ISNULL(t.pasarela, 'Mercado Pago') as gateway
          FROM pedidos p
          LEFT JOIN transacciones t ON p.id = t.pedido_id
          ORDER BY p.fecha_creacion DESC
        `);
        if (res.recordset && res.recordset.length > 0) {
          return res.recordset;
        }
      } catch (err: any) {
        console.error('[SQLServer] Error al obtener pedidos de BD:', err.message);
      }
    }
    return this.localOrders;
  }

}

