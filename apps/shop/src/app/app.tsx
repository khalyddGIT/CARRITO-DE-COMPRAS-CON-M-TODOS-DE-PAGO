import { lazy, Suspense, useState } from 'react';
import { Route, Routes, Navigate, Link, useNavigate } from 'react-router-dom';
import { LoadingSpinner } from '@org/shop-shared-ui';
import { CartProvider, useCart } from './cart-context';
import { CartDrawer } from './cart-drawer';
import { CheckoutPage } from './checkout-page';
import { AdminPage } from './admin-page';
import { BoxIcon, CartIcon, CreditCardIcon, ShieldCheckIcon } from '../components/icons';
import './app.css';

// Lazy load feature components
const ProductList = lazy(() => import('@org/shop-feature-products').then(m => ({ default: m.ProductList })));
const ProductDetail = lazy(() => import('@org/shop-feature-product-detail').then(m => ({ default: m.ProductDetail })));

function Navigation({ onCartToggle }: { onCartToggle: () => void }) {
  const { cartCount } = useCart();
  const navigate = useNavigate();

  return (
    <header className="app-header">
      <div className="header-content">
        <Link to="/products" className="brand-link">
          <div className="logo-badge">
            <img src="/logo.png" alt="VIBRA STORE Logo" className="brand-logo" />
          </div>
          <h1 className="app-title">
            VIBRA <span className="app-title-highlight">STORE</span>
          </h1>
        </Link>
        <div className="nav-actions">
          <button 
            className="cart-toggle-btn" 
            onClick={() => navigate('/admin')}
          >
            <ShieldCheckIcon size={18} className="text-slate-700" />
            <span>Admin</span>
          </button>
          <button className="cart-toggle-btn" onClick={onCartToggle}>
            <CartIcon size={18} className="text-slate-700" />
            <span>Carrito</span>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>
        </div>
      </div>
    </header>
  );
}


function MacDock({ onCartToggle }: { onCartToggle: () => void }) {
  const { cartCount } = useCart();
  const navigate = useNavigate();

  return (
    <div className="mac-dock-container">
      <div className="mac-dock">
        <div className="mac-dock-item" onClick={() => navigate('/products')}>
          <BoxIcon size={22} className="text-slate-700" />
          <span className="tooltip">Productos</span>
        </div>
        <div className="mac-dock-item" onClick={onCartToggle}>
          <CartIcon size={22} className="text-slate-700" />
          {cartCount > 0 && <span className="dock-badge">{cartCount}</span>}
          <span className="tooltip">Carrito</span>
        </div>
        <div className="mac-dock-item" onClick={() => navigate('/checkout')}>
          <CreditCardIcon size={22} className="text-slate-700" />
          <span className="tooltip">Pagar</span>
        </div>
        <div className="mac-dock-item" onClick={() => navigate('/admin')}>
          <ShieldCheckIcon size={22} className="text-slate-700" />
          <span className="tooltip">Admin</span>
        </div>
      </div>
    </div>
  );
}

function ProductListWrapper() {
  const { addToCart } = useCart();
  return <ProductList onAddToCart={addToCart} />;
}

function ProductDetailWrapper() {
  const { addToCart } = useCart();
  return <ProductDetail onAddToCart={addToCart} />;
}

export function App() {
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <CartProvider>
      <div className="app">
        <div className="bg-mesh" />
        <Navigation onCartToggle={() => setIsCartOpen(true)} />
        <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

        <main className="app-main">
          <Suspense fallback={<LoadingSpinner />}>
            <Routes>
              <Route path="/" element={<Navigate to="/products" replace />} />
              <Route path="/products" element={<ProductListWrapper />} />
              <Route path="/products/:id" element={<ProductDetailWrapper />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<Navigate to="/products" replace />} />
            </Routes>
          </Suspense>
        </main>

        <MacDock onCartToggle={() => setIsCartOpen(true)} />
      </div>
    </CartProvider>
  );
}

export default App;
