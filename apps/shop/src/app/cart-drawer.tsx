import { useCart } from './cart-context';
import { useNavigate } from 'react-router-dom';
import { CartIcon, TrashIcon, XIcon, ExternalLinkIcon } from '../components/icons';
import styles from './cart-drawer.module.css';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { cart, cartTotal, updateQuantity, removeFromCart, cartCount } = useCart();
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleCheckoutClick = () => {
    onClose();
    navigate('/checkout');
  };

  return (
    <div className={styles['drawer-overlay']} onClick={onClose}>
      <div className={styles['drawer-content']} onClick={(e) => e.stopPropagation()}>
        <header className={styles['drawer-header']}>
          <h2>Tu Carrito ({cartCount})</h2>
          <button className={styles['close-btn']} onClick={onClose}>
            <XIcon size={18} />
          </button>
        </header>

        <div className={styles['drawer-body']}>
          {cart.length === 0 ? (
            <div className={styles['empty-state']}>
              <span className={styles['empty-icon']}>
                <CartIcon size={44} className="text-slate-300" />
              </span>
              <p>Tu carrito está vacío</p>
              <button className={styles['keep-shopping-btn']} onClick={onClose}>
                Seguir Comprando
              </button>
            </div>
          ) : (
            <div className={styles['cart-items-list']}>
              {cart.map((item) => (
                <div key={item.product.id} className={styles['cart-item']}>
                  <img src={item.product.imageUrl} alt={item.product.name} />
                  <div className={styles['item-info']}>
                    <h3>{item.product.name}</h3>
                    <p className={styles['item-price']}>S/ {item.product.price.toFixed(2)}</p>
                    <div className={styles['quantity-controls']}>
                      <button 
                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                        className={styles['qty-btn']}
                      >
                        -
                      </button>
                      <span className={styles['qty-num']}>{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                        className={styles['qty-btn']}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <button 
                    onClick={() => removeFromCart(item.product.id)}
                    className={styles['remove-btn']}
                    aria-label="Remove item"
                  >
                    <TrashIcon size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <footer className={styles['drawer-footer']}>
            <div className={styles['total-row']}>
              <span>Subtotal</span>
              <span className={styles['total-amount']}>S/ {cartTotal.toFixed(2)}</span>
            </div>
            <p className={styles['shipping-notice']}>
              Impuestos y costos de envío calculados al finalizar la compra.
            </p>
            <button className={styles['checkout-btn']} onClick={handleCheckoutClick}>
              <span>Finalizar Compra</span>
              <ExternalLinkIcon size={16} />
            </button>
          </footer>
        )}
      </div>
    </div>
  );
}
