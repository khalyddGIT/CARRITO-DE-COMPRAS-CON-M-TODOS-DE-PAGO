import { useState, useEffect, useMemo } from 'react';
import { useProducts } from '@org/shop-data';
import { Product } from '@org/models';
import {
  BoxIcon,
  CartIcon,
  CreditCardIcon,
  TrendingUpIcon,
  UsersIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  XIcon,
  SearchIcon,
  FilterIcon,
} from '../components/icons';
import styles from './admin-page.module.css';

interface OrderItem {
  id: string;
  customerName: string;
  email: string;
  total: number;
  gateway: string;
  status: 'Completado' | 'Pendiente' | 'Reembolsado';
  date: string;
}

const INITIAL_ORDERS: OrderItem[] = [
  {
    id: 'ORD-9842',
    customerName: 'Carlos Mendoza',
    email: 'carlos.mendoza@email.com',
    total: 349.99,
    gateway: 'Stripe',
    status: 'Completado',
    date: '30 Jul 2026',
  },
  {
    id: 'ORD-9841',
    customerName: 'Mariana Silva',
    email: 'mariana.silva@email.com',
    total: 199.99,
    gateway: 'Mercado Pago',
    status: 'Completado',
    date: '30 Jul 2026',
  },
  {
    id: 'ORD-9840',
    customerName: 'Alejandro Torres',
    email: 'a.torres@email.com',
    total: 59.99,
    gateway: 'PayPal',
    status: 'Pendiente',
    date: '29 Jul 2026',
  },
  {
    id: 'ORD-9839',
    customerName: 'Sofia Gómez',
    email: 'sofia.gomez@email.com',
    total: 129.99,
    gateway: 'Stripe',
    status: 'Completado',
    date: '29 Jul 2026',
  },
  {
    id: 'ORD-9838',
    customerName: 'Fernando Ruiz',
    email: 'f.ruiz@email.com',
    total: 45.99,
    gateway: 'Mercado Pago',
    status: 'Completado',
    date: '28 Jul 2026',
  },
];

export function AdminPage() {
  const { products: initialProducts } = useProducts({}, 1, 50);
  const [productsList, setProductsList] = useState<Product[]>([]);
  const [ordersList, setOrdersList] = useState<OrderItem[]>(INITIAL_ORDERS);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'orders'>('dashboard');
  
  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [gatewayFilter, setGatewayFilter] = useState('all');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [newProduct, setNewProduct] = useState({
    name: '',
    price: '',
    category: 'Electrónica',
    imageUrl: '',
    description: '',
  });

  useEffect(() => {
    if (initialProducts.length > 0 && productsList.length === 0) {
      setProductsList(initialProducts);
    }
  }, [initialProducts, productsList.length]);

  // Load real orders from SQL Server backend
  useEffect(() => {
    fetch('http://localhost:3333/api/orders')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.data) && data.data.length > 0) {
          const mapped: OrderItem[] = data.data.map((item: any) => ({
            id: item.id || `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
            customerName: item.customerName || 'Cliente Registrado',
            email: item.email || 'cliente@ejemplo.com',
            total: Number(item.total || 0),
            gateway: item.gateway || 'Pasarela Web',
            status: item.status === 'PAGADO' || item.status === 'COMPLETED' ? 'Completado' : 'Pendiente',
            date: item.date ? new Date(item.date).toLocaleDateString('es-ES') : 'Hoy',
          }));
          setOrdersList(mapped);
        }
      })
      .catch((err) => console.error('Error al cargar órdenes de SQL Server:', err));
  }, []);

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return productsList.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        categoryFilter === 'all' || product.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [productsList, searchQuery, categoryFilter]);

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    return ordersList.filter((order) => {
      const matchesSearch =
        order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.email.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesGateway =
        gatewayFilter === 'all' ||
        order.gateway.toLowerCase().includes(gatewayFilter.toLowerCase());
      return matchesSearch && matchesGateway;
    });
  }, [ordersList, searchQuery, gatewayFilter]);

  // Actions
  const handleToggleStock = (id: string) => {
    setProductsList((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, inStock: !item.inStock } : item
      )
    );
  };

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este producto?')) {
      try {
        await fetch(`http://localhost:3333/api/products/${id}`, { method: 'DELETE' });
      } catch (err) {
        console.error('Error al eliminar en backend:', err);
      }
      setProductsList((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price) return;

    const payload = {
      name: newProduct.name,
      price: parseFloat(newProduct.price),
      category: newProduct.category || 'General',
      imageUrl:
        newProduct.imageUrl ||
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
      description: newProduct.description || 'Producto agregado desde el panel de administración.',
    };

    try {
      const res = await fetch('http://localhost:3333/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setProductsList((prev) => [data.data, ...prev]);
      } else {
        const created: Product = {
          id: String(Date.now()),
          ...payload,
          inStock: true,
          rating: 5.0,
          reviewCount: 1,
        };
        setProductsList((prev) => [created, ...prev]);
      }
    } catch (err) {
      console.error('Error al crear producto en backend:', err);
    }

    setIsAddModalOpen(false);
    setNewProduct({
      name: '',
      price: '',
      category: 'Electrónica',
      imageUrl: '',
      description: '',
    });
  };

  const handleUpdateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    setProductsList((prev) =>
      prev.map((item) => (item.id === editingProduct.id ? editingProduct : item))
    );
    setEditingProduct(null);
  };

  const totalSales = ordersList.reduce((acc, order) => acc + order.total, 0);

  return (
    <div className={styles['admin-container']}>
      {/* Top Banner / Navigation Header */}
      <div className={styles['admin-topbar']}>
        <div className={styles['title-area']}>
          <div className={styles['badge-live']}>
            <span className={styles['live-dot']} /> SQL Server Conectado
          </div>
          <h1>Panel de Control Admin</h1>
          <p>Gestiona inventarios, monitorea métricas en vivo y audita transacciones</p>
        </div>

        {/* Global Tab Navigation */}
        <div className={styles['admin-tabs']}>
          <button
            className={`${styles['tab-btn']} ${activeTab === 'dashboard' ? styles['active'] : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <TrendingUpIcon size={16} />
            <span>General</span>
          </button>
          <button
            className={`${styles['tab-btn']} ${activeTab === 'products' ? styles['active'] : ''}`}
            onClick={() => setActiveTab('products')}
          >
            <BoxIcon size={16} />
            <span>Productos ({productsList.length})</span>
          </button>
          <button
            className={`${styles['tab-btn']} ${activeTab === 'orders' ? styles['active'] : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <CartIcon size={16} />
            <span>Órdenes ({ordersList.length})</span>
          </button>
        </div>
      </div>

      {/* Bento KPI Analytics Grid */}
      <div className={styles['metrics-grid']}>
        <div className={styles['metric-card']}>
          <div className={`${styles['metric-icon']} ${styles['icon-emerald']}`}>
            <TrendingUpIcon size={24} />
          </div>
          <div className={styles['metric-content']}>
            <span className={styles['metric-trend-badge']}>+18.4% este mes</span>
            <h3>Ventas Totales</h3>
            <div className={styles['metric-value']}>S/ {totalSales.toFixed(2)}</div>
          </div>
        </div>

        <div className={styles['metric-card']}>
          <div className={`${styles['metric-icon']} ${styles['icon-indigo']}`}>
            <CartIcon size={24} />
          </div>
          <div className={styles['metric-content']}>
            <span className={styles['metric-trend-badge']}>+5 hoy</span>
            <h3>Órdenes Procesadas</h3>
            <div className={styles['metric-value']}>{ordersList.length}</div>
          </div>
        </div>

        <div className={styles['metric-card']}>
          <div className={`${styles['metric-icon']} ${styles['icon-amber']}`}>
            <BoxIcon size={24} />
          </div>
          <div className={styles['metric-content']}>
            <span className={styles['metric-trend-badge']}>Catalogados</span>
            <h3>Inventario Activo</h3>
            <div className={styles['metric-value']}>{productsList.length}</div>
          </div>
        </div>

        <div className={styles['metric-card']}>
          <div className={`${styles['metric-icon']} ${styles['icon-purple']}`}>
            <UsersIcon size={24} />
          </div>
          <div className={styles['metric-content']}>
            <span className={styles['metric-trend-badge']}>100% Verificados</span>
            <h3>Clientes Activos</h3>
            <div className={styles['metric-value']}>142</div>
          </div>
        </div>
      </div>

      {/* Global Toolbar Search & Filters */}
      <div className={styles['admin-toolbar']}>
        <div className={styles['search-box']}>
          <SearchIcon size={18} className={styles['search-icon']} />
          <input
            type="text"
            placeholder="Buscar por código, nombre o cliente..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={styles['search-input']}
          />
          {searchQuery && (
            <button className={styles['clear-search']} onClick={() => setSearchQuery('')}>
              <XIcon size={14} />
            </button>
          )}
        </div>

        {activeTab === 'products' && (
          <div className={styles['filter-group']}>
            <FilterIcon size={16} />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className={styles['filter-select']}
            >
              <option value="all">Todas las Categorías</option>
              <option value="Electrónica">Electrónica</option>
              <option value="Ropa">Ropa</option>
              <option value="Hogar y Cocina">Hogar y Cocina</option>
              <option value="Deportes">Deportes</option>
              <option value="Accesorios">Accesorios</option>
            </select>
          </div>
        )}

        {(activeTab === 'orders' || activeTab === 'dashboard') && (
          <div className={styles['filter-group']}>
            <FilterIcon size={16} />
            <select
              value={gatewayFilter}
              onChange={(e) => setGatewayFilter(e.target.value)}
              className={styles['filter-select']}
            >
              <option value="all">Todas las Pasarelas</option>
              <option value="stripe">Stripe</option>
              <option value="mercado">Mercado Pago</option>
              <option value="paypal">PayPal</option>
              <option value="yape">Yape</option>
              <option value="simulado">Tarjeta Demo</option>
            </select>
          </div>
        )}
      </div>

      {/* MAIN CONTENT BASED ON ACTIVE TAB */}

      {/* 1. DASHBOARD TAB */}
      {activeTab === 'dashboard' && (
        <div className={styles['section-card']}>
          <div className={styles['section-header']}>
            <div>
              <h2>Ventas y Pedidos Recientes</h2>
              <span className={styles['section-subtitle']}>Monitoreo en tiempo real de transacciones procesadas</span>
            </div>
          </div>
          <div className={styles['table-wrapper']}>
            <table className={styles['data-table']}>
              <thead>
                <tr>
                  <th>Nº Orden</th>
                  <th>Cliente</th>
                  <th>Pasarela</th>
                  <th>Estado</th>
                  <th>Fecha</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className={styles['empty-table']}>
                      No se encontraron órdenes para la búsqueda.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => (
                    <tr key={order.id}>
                      <td style={{ fontWeight: 800, color: 'var(--vermilion-700)' }}>{order.id}</td>
                      <td>
                        <div>
                          <div style={{ fontWeight: 700 }}>{order.customerName}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{order.email}</div>
                        </div>
                      </td>
                      <td>
                        <span className={styles['gateway-badge']}>
                          <CreditCardIcon size={12} style={{ marginRight: 4 }} />
                          {order.gateway}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`${styles['status-badge']} ${
                            order.status === 'Completado'
                              ? styles['status-completed']
                              : styles['status-pending']
                          }`}
                        >
                          <span className={styles['dot-indicator']} /> {order.status}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{order.date}</td>
                      <td style={{ fontWeight: 900, fontSize: '1rem' }}>S/ {order.total.toFixed(2)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. PRODUCTS TAB */}
      {activeTab === 'products' && (
        <div className={styles['section-card']}>
          <div className={styles['section-header']}>
            <div>
              <h2>Inventario de Productos</h2>
              <span className={styles['section-subtitle']}>Gestión de stock, precios y catálogo activo</span>
            </div>
            <button className={styles['add-btn']} onClick={() => setIsAddModalOpen(true)}>
              <PlusIcon size={16} />
              <span>Nuevo Producto</span>
            </button>
          </div>
          <div className={styles['table-wrapper']}>
            <table className={styles['data-table']}>
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Stock</th>
                  <th>Valoración</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className={styles['empty-table']}>
                      No se encontraron productos que coincidan con la búsqueda.
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <div className={styles['product-row-info']}>
                          <img src={product.imageUrl} alt={product.name} className={styles['table-img']} />
                          <div>
                            <div style={{ fontWeight: 700 }}>{product.name}</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                              ID: {product.id}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={styles['category-pill']}>{product.category}</span>
                      </td>
                      <td style={{ fontWeight: 800, color: 'var(--vermilion-700)' }}>
                        S/ {product.price.toFixed(2)}
                      </td>
                      <td>
                        <span
                          onClick={() => handleToggleStock(product.id)}
                          className={`${styles['status-badge']} ${
                            product.inStock ? styles['status-instock'] : styles['status-outstock']
                          }`}
                          style={{ cursor: 'pointer' }}
                          title="Haz clic para cambiar estado de stock"
                        >
                          <span className={styles['dot-indicator']} />
                          {product.inStock ? 'En Stock' : 'Agotado'}
                        </span>
                      </td>
                      <td style={{ fontWeight: 700, color: '#f59e0b' }}>★ {product.rating}</td>
                      <td>
                        <div className={styles['action-cell']}>
                          <button
                            className={styles['icon-btn']}
                            onClick={() => setEditingProduct(product)}
                            title="Editar Producto"
                          >
                            <PencilIcon size={14} />
                          </button>
                          <button
                            className={`${styles['icon-btn']} ${styles['delete']}`}
                            onClick={() => handleDeleteProduct(product.id)}
                            title="Eliminar Producto"
                          >
                            <TrashIcon size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. ORDERS TAB */}
      {activeTab === 'orders' && (
        <div className={styles['section-card']}>
          <div className={styles['section-header']}>
            <div>
              <h2>Historial Completo de Transacciones</h2>
              <span className={styles['section-subtitle']}>Registro detallado de órdenes en SQL Server</span>
            </div>
          </div>
          <div className={styles['table-wrapper']}>
            <table className={styles['data-table']}>
              <thead>
                <tr>
                  <th>ID Orden</th>
                  <th>Cliente</th>
                  <th>Método de Pago</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                  <th>Importe Total</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className={styles['empty-table']}>
                      No se encontraron transacciones.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => (
                    <tr key={order.id}>
                      <td style={{ fontWeight: 800, color: 'var(--vermilion-700)' }}>{order.id}</td>
                      <td>
                        <div>
                          <div style={{ fontWeight: 700 }}>{order.customerName}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{order.email}</div>
                        </div>
                      </td>
                      <td>
                        <span className={styles['gateway-badge']}>
                          <CreditCardIcon size={12} style={{ marginRight: 4 }} />
                          {order.gateway}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{order.date}</td>
                      <td>
                        <span
                          className={`${styles['status-badge']} ${
                            order.status === 'Completado'
                              ? styles['status-completed']
                              : styles['status-pending']
                          }`}
                        >
                          <span className={styles['dot-indicator']} /> {order.status}
                        </span>
                      </td>
                      <td style={{ fontWeight: 900, fontSize: '1rem' }}>S/ {order.total.toFixed(2)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE PRODUCT MODAL */}
      {isAddModalOpen && (
        <div className={styles['modal-overlay']} onClick={() => setIsAddModalOpen(false)}>
          <div className={styles['modal-card']} onClick={(e) => e.stopPropagation()}>
            <div className={styles['modal-header']}>
              <div>
                <h3>Agregar Nuevo Producto</h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Ingresa los detalles para publicar en el catálogo</span>
              </div>
              <button className={styles['modal-close-btn']} onClick={() => setIsAddModalOpen(false)}>
                <XIcon size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateProduct}>
              <div className={styles['form-group']}>
                <label>Nombre del Producto *</label>
                <input
                  type="text"
                  required
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  placeholder="ej. Audífonos Bluetooth Pro"
                  className={styles['form-input']}
                />
              </div>

              <div className={styles['form-row-2']}>
                <div className={styles['form-group']}>
                  <label>Precio (S/) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                    placeholder="99.99"
                    className={styles['form-input']}
                  />
                </div>

                <div className={styles['form-group']}>
                  <label>Categoría</label>
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    className={styles['form-input']}
                  >
                    <option value="Electrónica">Electrónica</option>
                    <option value="Ropa">Ropa</option>
                    <option value="Hogar y Cocina">Hogar y Cocina</option>
                    <option value="Deportes">Deportes</option>
                    <option value="Accesorios">Accesorios</option>
                  </select>
                </div>
              </div>

              <div className={styles['form-group']}>
                <label>URL de la Imagen</label>
                <input
                  type="url"
                  value={newProduct.imageUrl}
                  onChange={(e) => setNewProduct({ ...newProduct, imageUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className={styles['form-input']}
                />
              </div>

              <div className={styles['form-group']}>
                <label>Descripción</label>
                <textarea
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  placeholder="Breve descripción del producto..."
                  className={styles['form-input']}
                  rows={3}
                />
              </div>

              <div className={styles['modal-actions']}>
                <button
                  type="button"
                  className={styles['btn-cancel']}
                  onClick={() => setIsAddModalOpen(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className={styles['form-submit']}>
                  Guardar Producto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT PRODUCT MODAL */}
      {editingProduct && (
        <div className={styles['modal-overlay']} onClick={() => setEditingProduct(null)}>
          <div className={styles['modal-card']} onClick={(e) => e.stopPropagation()}>
            <div className={styles['modal-header']}>
              <div>
                <h3>Editar Producto</h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Modifica los datos del producto seleccionado</span>
              </div>
              <button className={styles['modal-close-btn']} onClick={() => setEditingProduct(null)}>
                <XIcon size={18} />
              </button>
            </div>
            <form onSubmit={handleUpdateProduct}>
              <div className={styles['form-group']}>
                <label>Nombre del Producto</label>
                <input
                  type="text"
                  required
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className={styles['form-input']}
                />
              </div>

              <div className={styles['form-row-2']}>
                <div className={styles['form-group']}>
                  <label>Precio (S/)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editingProduct.price}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, price: parseFloat(e.target.value) || 0 })
                    }
                    className={styles['form-input']}
                  />
                </div>

                <div className={styles['form-group']}>
                  <label>Categoría</label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                    className={styles['form-input']}
                  >
                    <option value="Electrónica">Electrónica</option>
                    <option value="Ropa">Ropa</option>
                    <option value="Hogar y Cocina">Hogar y Cocina</option>
                    <option value="Deportes">Deportes</option>
                    <option value="Accesorios">Accesorios</option>
                  </select>
                </div>
              </div>

              <div className={styles['form-group']}>
                <label>URL de la Imagen</label>
                <input
                  type="url"
                  value={editingProduct.imageUrl}
                  onChange={(e) => setEditingProduct({ ...editingProduct, imageUrl: e.target.value })}
                  className={styles['form-input']}
                />
              </div>

              <div className={styles['modal-actions']}>
                <button
                  type="button"
                  className={styles['btn-cancel']}
                  onClick={() => setEditingProduct(null)}
                >
                  Cancelar
                </button>
                <button type="submit" className={styles['form-submit']}>
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPage;
