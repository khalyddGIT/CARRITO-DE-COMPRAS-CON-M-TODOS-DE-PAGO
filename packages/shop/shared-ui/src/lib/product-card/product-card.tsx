import { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Product } from '@org/models';
import styles from './product-card.module.css';

interface ProductCardProps {
  product: Product;
  onProductClick: (product: Product) => void;
  onAddToCart?: (product: Product) => void;
}

export function ProductCard({ product, onProductClick, onAddToCart }: ProductCardProps) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const getStars = () => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(i < Math.floor(product.rating));
    }
    return stars;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onProductClick(product);
    }
  };

  // Pre-generate meteor configuration for rendering on hover
  const meteorCount = 8;
  const meteors = new Array(meteorCount).fill(0).map((_, i) => ({
    left: Math.floor(Math.random() * 250) + 'px',
    delay: (Math.random() * 1.5).toFixed(2) + 's',
    duration: (Math.random() * 4 + 3).toFixed(2) + 's',
  }));

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`${styles['product-card']} ${!product.inStock ? styles['out-of-stock'] : ''}`}
      onClick={() => onProductClick(product)}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="button"
      aria-label={`View details for ${product.name}`}
      style={{ position: 'relative' }}
    >
      {/* Spotlight mouse hover glow */}
      {isHovered && (
        <div
          className={styles['spotlight-overlay']}
          style={{
            background: `radial-gradient(280px circle at ${position.x}px ${position.y}px, rgba(255, 87, 34, 0.14), transparent 80%)`,
          }}
        />
      )}

      {/* Meteors falling effect */}
      {isHovered && (
        <div className={styles['meteors-container']}>
          {meteors.map((m, idx) => (
            <span
              key={idx}
              className="animate-meteor absolute h-0.5 w-0.5 rounded-[9999px] bg-slate-400 shadow-[0_0_0_1px_rgba(255,255,255,0.2)] rotate-[215deg] pointer-events-none"
              style={{
                top: 0,
                left: m.left,
                animationDelay: m.delay,
                animationDuration: m.duration,
              }}
            />
          ))}
        </div>
      )}

      <div className={styles['product-image']}>
        <img src={product.imageUrl} alt={product.name} />
        {!product.inStock && (
          <div className={styles['out-of-stock-overlay']}>Agotado</div>
        )}
      </div>
      <div className={styles['product-info']}>
        <p className={styles['product-category']}>{product.category}</p>
        <h3 className={styles['product-name']}>{product.name}</h3>
        <div className={styles['product-rating']}>
          <span className={styles['stars']}>
            {getStars().map((filled, index) => (
              <span key={index} className={filled ? styles['filled'] : ''}>
                ★
              </span>
            ))}
          </span>
          <span className={styles['review-count']}>({product.reviewCount})</span>
        </div>
        <div className={styles['product-price-row']}>
          <div className={styles['product-price']}>
            S/ {product.price.toFixed(2)}
          </div>
          <button
            className={styles['add-cart-btn']}
            onClick={(e) => {
              e.stopPropagation();
              if (product.inStock && onAddToCart) {
                onAddToCart(product);
              }
            }}
            disabled={!product.inStock}
            title={product.inStock ? "Añadir al carrito" : "Agotado"}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
            <span>{product.inStock ? '+ Añadir' : 'Agotado'}</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export default ProductCard;