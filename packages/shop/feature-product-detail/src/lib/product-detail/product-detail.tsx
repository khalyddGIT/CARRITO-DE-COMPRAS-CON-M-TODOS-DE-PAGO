import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProduct } from '@org/shop-data';
import { LoadingSpinner, ErrorMessage } from '@org/shop-shared-ui';
import styles from './product-detail.module.css';

interface ProductDetailProps {
  onAddToCart?: (product: any, quantity: number) => void;
}

export function ProductDetail({ onAddToCart }: ProductDetailProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { product, loading, error } = useProduct(id);
  const [showToast, setShowToast] = useState(false);
  const [quantity, setQuantity] = useState(1);

  const handleBackClick = () => {
    navigate('/products');
  };

  const handleAddToCart = () => {
    if (product && onAddToCart) {
      onAddToCart(product, quantity);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }
  };

  const handleRetry = () => {
    window.location.reload();
  };

  const getStars = () => {
    if (!product) return [];
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(i < Math.floor(product.rating));
    }
    return stars;
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={handleRetry} />;
  }

  if (!product) {
    return <ErrorMessage message="Producto no encontrado" onRetry={handleRetry} />;
  }

  return (
    <div className={styles['product-detail-container']}>
      {showToast && (
        <div className={styles['custom-toast']}>
          <span className={styles['toast-icon']}>✓</span>
          <span>Añadido al carrito: {product.name} ({quantity} ud.)</span>
        </div>
      )}

      <button className={styles['back-button']} onClick={handleBackClick}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="2.5"
          stroke="currentColor"
          style={{ width: '16px', height: '16px', marginRight: '8px', display: 'inline-block', verticalAlign: 'middle' }}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
        </svg>
        <span>Volver a la tienda</span>
      </button>

      <div className={styles['product-detail']}>
        <div className={styles['product-image']}>
          <img src={product.imageUrl} alt={product.name} />
          {!product.inStock && (
            <div className={styles['out-of-stock-overlay']}>Agotado</div>
          )}
        </div>

        <div className={styles['product-info']}>
          <div className={styles['product-category']}>{product.category}</div>
          <h1 className={styles['product-name']}>{product.name}</h1>

          <div className={styles['product-rating']}>
            <span className={styles['stars']}>
              {getStars().map((filled, index) => (
                <span key={index} className={filled ? styles['filled'] : ''}>
                  ★
                </span>
              ))}
            </span>
            <span className={styles['review-count']}>
              ({product.reviewCount} opiniones)
            </span>
          </div>

          <div className={styles['product-price']}>
            S/ {product.price.toFixed(2)}
          </div>

          <div className={styles['product-availability']}>
            {product.inStock ? (
              <span className={styles['in-stock']}>✓ En Stock</span>
            ) : (
              <span className={styles['out-of-stock']}>Agotado</span>
            )}
          </div>

          <div className={styles['product-description']}>
            <h2>Descripción</h2>
            <p>{product.description}</p>
          </div>

          <div className={styles['product-actions']}>
            {product.inStock && (
              <div className={styles['qty-selector']}>
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className={styles['qty-btn']}
                >
                  -
                </button>
                <span className={styles['qty-num']}>{quantity}</span>
                <button onClick={() => setQuantity((q) => q + 1)} className={styles['qty-btn']}>
                  +
                </button>
              </div>
            )}
            <button
              className={styles['add-to-cart-btn']}
              onClick={handleAddToCart}
              disabled={!product.inStock}
            >
              {product.inStock ? 'Añadir al Carrito' : 'Agotado'}
            </button>
          </div>

          <div className={styles['product-details']}>
            <h3>Detalles del Producto</h3>
            <ul>
              <li>
                <strong>Código:</strong> {product.id}
              </li>
              <li>
                <strong>Categoría:</strong> {product.category}
              </li>
              <li>
                <strong>Calificación:</strong> {product.rating.toFixed(1)} / 5
              </li>
              <li>
                <strong>Reseñas:</strong> {product.reviewCount} clientes opinaron
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;
