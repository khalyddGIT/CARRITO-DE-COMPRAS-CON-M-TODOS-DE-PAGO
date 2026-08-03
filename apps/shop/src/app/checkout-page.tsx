import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useCart } from './cart-context';
import { CheckIcon, XIcon, StripeLogoIcon, MercadoPagoLogoIcon, PayPalLogoIcon, VisaLogoIcon, MasterCardLogoIcon, YapeLogoIcon, YapeFullLogoIcon, LockIcon, EyeIcon, EyeOffIcon, ContactlessIcon, ArrowRightIcon, ZapIcon, PhoneIcon } from '../components/icons';


import styles from './checkout-page.module.css';

type PaymentMethodOption = 'stripe' | 'mercadopago' | 'paypal' | 'simulated_card' | 'simulated_yape';

export function CheckoutPage() {
  const { cart, cartTotal, checkout, clearCart } = useCart();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const statusParam = searchParams.get('status');
  const sessionIdParam = searchParams.get('session_id');

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodOption>('simulated_card');
  const [isPaymentStep, setIsPaymentStep] = useState(false);
  const [loading, setLoading] = useState(false);
  const [paypalLoaded, setPaypalLoaded] = useState(false);
  const [showCardNumber, setShowCardNumber] = useState(false);
  
  const [checkoutStatus, setCheckoutStatus] = useState<'idle' | 'success' | 'cancel'>(
    statusParam === 'success' ? 'success' : statusParam === 'cancel' ? 'cancel' : 'idle'
  );

  // Simulated Card fields state
  const [cardNumber, setCardNumber] = useState('5678 9012 3456 1267');
  const [cardHolder, setCardHolder] = useState('Cameron Williamson');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('888');
  const [cardBrand, setCardBrand] = useState<'visa' | 'mastercard'>('mastercard');

  const handleCardNumberChange = (val: string) => {
    setCardNumber(val);
    const cleanNum = val.replace(/\s+/g, '');
    if (cleanNum.startsWith('4')) {
      setCardBrand('visa');
    } else if (cleanNum.startsWith('5')) {
      setCardBrand('mastercard');
    }
  };


  // Simulated Yape approval code state
  const [yapeCode, setYapeCode] = useState('');

  const gatewayParam = searchParams.get('gateway');
  const collectionIdParam = searchParams.get('collection_id');
  const collectionStatusParam = searchParams.get('collection_status');
  const paymentIdParam = searchParams.get('payment_id') || collectionIdParam;
  const preferenceIdParam = searchParams.get('preference_id');

  const hasVerified = useRef(false);

  // Clear cart and verify payment session EXACTLY ONCE with backend
  useEffect(() => {
    const isMpReturn = gatewayParam === 'mercadopago' || collectionStatusParam === 'approved' || collectionIdParam || paymentIdParam;
    
    if ((statusParam === 'success' || isMpReturn) && !hasVerified.current) {
      hasVerified.current = true;
      clearCart();
      setCheckoutStatus('success');

      if (sessionIdParam) {
        fetch(`http://localhost:3333/api/checkout/stripe/verify?session_id=${sessionIdParam}`)
          .then((res) => res.json())
          .then((data) => console.log('[Stripe Verification Result]:', data))
          .catch((err) => console.error('[Stripe Verification Error]:', err));
      }

      if (isMpReturn) {
        const mpParams = new URLSearchParams();
        if (paymentIdParam) mpParams.append('payment_id', paymentIdParam);
        if (collectionIdParam) mpParams.append('collection_id', collectionIdParam);
        if (preferenceIdParam) mpParams.append('preference_id', preferenceIdParam);
        if (collectionStatusParam) mpParams.append('collection_status', collectionStatusParam);

        fetch(`http://localhost:3333/api/checkout/mercadopago/verify?${mpParams.toString()}`)
          .then((res) => res.json())
          .then((data) => console.log('[MercadoPago Verification Result]:', data))
          .catch((err) => console.error('[MercadoPago Verification Error]:', err));
      }
    }
  }, [statusParam, sessionIdParam, gatewayParam, collectionStatusParam, paymentIdParam, collectionIdParam, preferenceIdParam, clearCart]);

  // PayPal Script Loader
  useEffect(() => {
    if (paymentMethod === 'paypal' && isPaymentStep && !paypalLoaded && checkoutStatus === 'idle') {
      const script = document.createElement('script');
      script.src = `https://www.paypal.com/sdk/js?client-id=BAADoNYpVsJd20zFA2pZHva0nt7lYj4GnPqKFDFI_7Cdta0qd-FqG4g8wmndZYuPPcEAmSO-ukcu2mJDR0&currency=USD&intent=capture&enable-funding=card`;
      script.async = true;
      script.onload = () => {
        setPaypalLoaded(true);
      };
      document.body.appendChild(script);
      return () => {
        if (document.body.contains(script)) {
          document.body.removeChild(script);
        }
      };
    }
  }, [paymentMethod, isPaymentStep, paypalLoaded, checkoutStatus]);

  // PayPal Button Render
  useEffect(() => {
    if (paypalLoaded && paymentMethod === 'paypal' && isPaymentStep && checkoutStatus === 'idle') {
      const container = document.getElementById('paypal-button-container');
      if (container && (window as any).paypal) {
        container.innerHTML = '';
        (window as any).paypal.Buttons({
          createOrder: async () => {
            const res = await fetch('http://localhost:3333/api/checkout/paypal/create', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                items: cart.map(i => ({
                  name: i.product.name,
                  price: i.product.price,
                  quantity: i.quantity
                })),
                customerEmail: customerEmail || 'cliente@ejemplo.com',
                customerName: customerName || 'Cliente'
              })
            });
            const data = await res.json();
            if (!data.success || (!data.id && !data.orderId)) {
              throw new Error(data.error || 'Error al crear orden en PayPal');
            }
            return data.id || data.orderId;
          },
          onApprove: async (data: any) => {
            const res = await fetch(`http://localhost:3333/api/checkout/paypal/capture/${data.orderID}`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' }
            });
            const captureData = await res.json();
            if (captureData.status === 'COMPLETED' || captureData.success) {
              clearCart();
              setCheckoutStatus('success');
            } else {
              alert(captureData.error || 'Falló el procesamiento de PayPal');
            }
          },
          onError: (err: any) => {
            console.error('[PayPal Error]:', err);
            alert('Aviso al procesar con PayPal. Verifica la consola para más detalles.');
          }
        }).render('#paypal-button-container');
      }
    }
  }, [paypalLoaded, paymentMethod, isPaymentStep, checkoutStatus, cart, customerEmail, customerName, clearCart]);


  const handleGoToPaymentView = () => {
    if (!customerName || !customerEmail) {
      alert('Por favor completa tu Nombre y Correo Electrónico antes de continuar al pago.');
      return;
    }
    setIsPaymentStep(true);
  };

  const handleProcessCheckout = async () => {
    try {
      setLoading(true);

      if (paymentMethod === 'simulated_card') {
        if (!cardNumber || !cardHolder || !cardExpiry || !cardCvv) {
          alert('Por favor completa todos los campos de la tarjeta.');
          setLoading(false);
          return;
        }

        const res = await fetch('http://localhost:3333/api/checkout/simulated', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            paymentMethod: 'simulated_card',
            customerName: cardHolder || customerName || 'Cliente Demo',
            customerEmail: customerEmail || 'cliente@ejemplo.com',
            total: cartTotal
          })
        });
        const data = await res.json();
        if (data.success) {
          clearCart();
          setCheckoutStatus('success');
        } else {
          alert(data.error || 'Error al procesar el pago con tarjeta demo');
        }
        return;
      }

      if (paymentMethod === 'simulated_yape') {
        if (!yapeCode || yapeCode.trim().length < 6) {
          alert('Por favor ingresa un Código de Aprobación Yape de 6 dígitos.');
          setLoading(false);
          return;
        }

        const res = await fetch('http://localhost:3333/api/checkout/simulated', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            paymentMethod: 'simulated_yape',
            customerName: customerName || 'Cliente Yape',
            customerEmail: customerEmail || 'cliente@ejemplo.com',
            total: cartTotal,
            yapeCode
          })
        });
        const data = await res.json();
        if (data.success) {
          clearCart();
          setCheckoutStatus('success');
        } else {
          alert(data.error || 'Error al confirmar Yapeo');
        }
        return;
      }

      // External Gateways (Stripe, Mercado Pago)
      const res = await checkout(paymentMethod as any, {
        customerEmail: customerEmail || 'cliente@ejemplo.com',
        customerName: customerName || 'Cliente'
      });

      if (res.url) {
        clearCart();
        window.location.href = res.url;
      } else if (res.success) {
        clearCart();
        setCheckoutStatus('success');
      } else if (res.error) {
        alert(res.error);
      }
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Error en la transacción');
    } finally {
      setLoading(false);
    }
  };


  // Render Success State (Receipt Card)
  if (checkoutStatus === 'success') {
    const handleReturnToHome = () => {
      clearCart();
      navigate('/', { replace: true });
    };

    const displayTxId = paymentIdParam || sessionIdParam || `ORD-${Math.floor(10000000 + Math.random() * 90000000)}`;
    const displayGateway = gatewayParam ? (gatewayParam === 'mercadopago' ? 'Mercado Pago' : gatewayParam) : (paymentMethod === 'stripe' ? 'Stripe' : paymentMethod === 'paypal' ? 'PayPal' : paymentMethod === 'simulated_yape' ? 'Yape' : 'Tarjeta Demo');
    const displayDate = new Date().toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' });

    return (
      <div className={styles['status-card']}>
        <div className={styles['success-icon-ring']}>
          <div className={styles['success-icon-core']}>
            <CheckIcon size={28} style={{ color: '#ffffff' }} />
          </div>
        </div>

        <h1 className={styles['status-title']}>Pago Exitoso</h1>
        <p className={styles['status-subtitle']}>Pago procesado y registrado correctamente en SQL Server</p>

        <div className={styles['receipt-card']}>
          <h3 className={styles['receipt-card-title']}>Detalles de la Transacción</h3>
          
          <div className={styles['receipt-row']}>
            <span className={styles['receipt-label']}>ID de Transacción</span>
            <span className={styles['receipt-val-bold']}>{displayTxId}</span>
          </div>

          <div className={styles['receipt-row']}>
            <span className={styles['receipt-label']}>Fecha</span>
            <span className={styles['receipt-value']}>{displayDate}</span>
          </div>

          <div className={styles['receipt-row']}>
            <span className={styles['receipt-label']}>Pasarela / Método</span>
            <span className={styles['receipt-value']}>{displayGateway}</span>
          </div>

          <div className={styles['receipt-row']}>
            <span className={styles['receipt-label']}>Monto Total</span>
            <span className={styles['receipt-val-bold']}>S/ {cartTotal > 0 ? cartTotal.toFixed(2) : '149.99'}</span>
          </div>

          <div className={styles['receipt-row']} style={{ borderBottom: 'none' }}>
            <span className={styles['receipt-label']}>Estado</span>
            <span className={styles['receipt-status-badge']}>Éxito / PAGADO</span>
          </div>
        </div>

        <button className={styles['action-button-orange']} onClick={handleReturnToHome}>
          Volver al Inicio
        </button>
      </div>
    );
  }

  // Render Cancel State
  if (checkoutStatus === 'cancel') {
    return (
      <div className={styles['status-card']}>
        <div className={styles['cancel-icon']}>
          <XIcon size={32} className="text-vermilion-800" />
        </div>
        <h1 className={styles['status-title']}>Pago Cancelado</h1>
        <p className={styles['status-text']}>
          El proceso de pago fue cancelado o rechazado. Puedes volver a intentarlo cuando desees.
        </p>
        <button className={styles['action-button-orange']} onClick={() => setCheckoutStatus('idle')}>
          Reintentar Pago
        </button>
      </div>
    );
  }

  return (
    <div className={styles['checkout-container']}>
      {cart.length === 0 ? (
        <div className={styles['empty-checkout']}>
          <p>Tu carrito está vacío</p>
          <Link to="/products" className={styles['shop-link']}>Ir a ver productos</Link>
        </div>
      ) : (
        <>
          {/* STEP 2: DEDICATED PAYMENT VIEW (MATCHING USER SCREENSHOT) */}
          {isPaymentStep ? (
            <div>
              <button 
                className={styles['back-to-selection-btn']} 
                onClick={() => setIsPaymentStep(false)}
              >
                ← Volver a la selección de datos
              </button>

              {/* CARD PAYMENT DEDICATED SPLIT PANEL */}
              {paymentMethod === 'simulated_card' && (
                <div className={styles['payment-split-card']}>
                  {/* Left Side: Dynamic Interactive Metallic Glass Card Showcase */}
                  <div className={styles['split-left-dark']}>
                    {/* Brand Switcher Tabs */}
                    <div className={styles['card-brand-tabs']}>
                      <button
                        type="button"
                        className={`${styles['brand-tab']} ${cardBrand === 'visa' ? styles['active'] : ''}`}
                        onClick={() => {
                          setCardBrand('visa');
                          if (!cardNumber || cardNumber.startsWith('5')) setCardNumber('4242 4242 4242 4242');
                        }}
                      >
                        <VisaLogoIcon height={14} fill={cardBrand === 'visa' ? '#ffffff' : '#94a3b8'} />
                        <span>Visa</span>
                      </button>
                      <button
                        type="button"
                        className={`${styles['brand-tab']} ${cardBrand === 'mastercard' ? styles['active'] : ''}`}
                        onClick={() => {
                          setCardBrand('mastercard');
                          if (!cardNumber || cardNumber.startsWith('4')) setCardNumber('5678 9012 3456 1267');
                        }}
                      >
                        <MasterCardLogoIcon height={16} />
                        <span>MasterCard</span>
                      </button>
                    </div>

                    <div className={`${styles['interactive-card-preview']} ${cardBrand === 'visa' ? styles['card-theme-visa'] : styles['card-theme-mastercard']}`}>
                      <div className={styles['card-chip-row']}>
                        <div className={styles['emv-chip']}>
                          <div className={styles['chip-line']}></div>
                          <div className={styles['chip-line']}></div>
                        </div>
                        <span className={styles['contactless-icon']}>
                          <ContactlessIcon size={22} />
                        </span>
                      </div>

                      <div className={styles['card-number-display']}>
                        {cardNumber ? cardNumber : '•••• •••• •••• 1267'}
                      </div>

                      <div className={styles['card-bottom-row']}>
                        <div className={styles['card-holder-group']}>
                          <span className={styles['card-label-sub']}>TITULAR</span>
                          <span className={styles['card-val-sub']}>
                            {cardHolder ? cardHolder.toUpperCase() : (customerName ? customerName.toUpperCase() : 'CAMERON WILLIAMSON')}
                          </span>
                        </div>
                        <div className={styles['card-expiry-group']}>
                          <span className={styles['card-label-sub']}>EXPIRACIÓN</span>
                          <span className={styles['card-val-sub']}>{cardExpiry || '12/28'}</span>
                        </div>
                        <div className={styles['card-brand-logo']}>
                          {cardBrand === 'visa' ? (
                            <VisaLogoIcon height={18} fill="#ffffff" />
                          ) : (
                            <MasterCardLogoIcon height={26} />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Side: Clean Payment Form (Spanish & Vermilion System) */}
                  <div className={styles['split-right-form']}>
                    <div>
                      <div className={styles['split-form-header']}>
                        <h2 className={styles['split-form-title']}>Pago con Tarjeta</h2>
                      </div>


                      <div className={styles['card-logos-row']}>
                        <VisaLogoIcon height={20} />
                        <MasterCardLogoIcon height={22} />
                        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Crédito y Débito Aceptados</span>
                      </div>

                      <div className={styles['field-group']}>
                        <label>Número de Tarjeta *</label>
                        <div className={styles['field-input-wrapper']}>
                          <input
                            type={showCardNumber ? 'text' : 'password'}
                            className={styles['field-input']}
                            value={cardNumber}
                            onChange={(e) => handleCardNumberChange(e.target.value)}
                            placeholder={cardBrand === 'visa' ? "4242 4242 4242 4242" : "5678 9012 3456 1267"}
                          />
                          <span 
                            className={styles['input-eye-icon']}
                            onClick={() => setShowCardNumber(!showCardNumber)}
                            title={showCardNumber ? "Ocultar" : "Mostrar"}
                          >
                            {showCardNumber ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                          </span>
                        </div>
                      </div>



                      <div className={styles['field-group']}>
                        <label>Nombre del Titular *</label>
                        <input
                          type="text"
                          className={styles['field-input']}
                          value={cardHolder || customerName}
                          onChange={(e) => setCardHolder(e.target.value)}
                          placeholder="Ej. Cameron Williamson"
                        />
                      </div>

                      <div className={styles['form-row-2col']}>
                        <div>
                          <label style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>
                            Vencimiento (MM/AA) *
                          </label>
                          <input
                            type="text"
                            className={styles['field-input']}
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="12/28"
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>
                            Código CVV *
                          </label>
                          <input
                            type="password"
                            maxLength={4}
                            className={styles['field-input']}
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            placeholder="888"
                          />
                        </div>
                      </div>
                    </div>

                    <div style={{ marginTop: '16px' }}>
                      <div className={styles['total-summary-line']}>
                        <span>Monto Total a Pagar:</span>
                        <span className={styles['total-summary-amount']}>S/ {cartTotal.toFixed(2)}</span>
                      </div>

                      <button
                        onClick={handleProcessCheckout}
                        disabled={loading}
                        className={styles['btn-purple-cta']}
                      >
                        {loading ? <span className={styles['btn-spinner']} /> : `Pagar S/ ${cartTotal.toFixed(2)}`}
                      </button>
                    </div>
                  </div>
                </div>
              )}


              {/* YAPE DEDICATED PAYMENT VIEW */}
              {paymentMethod === 'simulated_yape' && (
                <div className={styles['yape-simulation-card']}>
                  <div className={styles['yape-header']}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <YapeFullLogoIcon height={40} />
                      <div>
                        <h2 className={styles['yape-header-title']}>Pago con Yape QR</h2>
                        <span className={styles['yape-header-sub']}>Escanea y yapea en segundos sin comisiones</span>
                      </div>
                    </div>
                  </div>


                  <div className={styles['yape-main-grid']}>
                    {/* Left: QR & Account Info */}
                    <div className={styles['yape-qr-section']}>
                      <div className={styles['yape-qr-wrapper']}>
                        <img
                          src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=YAPE-VIBRA-STORE-PAYMENT"
                          alt="Yape QR Code"
                          className={styles['yape-qr-img']}
                        />
                      </div>
                      <div className={styles['yape-account-info']}>
                        <span className={styles['yape-account-name']}>VIBRA STORE S.A.C.</span>
                        <div className={styles['yape-phone-pill']}>
                          <PhoneIcon size={14} style={{ marginRight: '4px' }} />
                          <span>987 654 321</span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Step-by-step Instructions & Input */}
                    <div className={styles['yape-instructions-section']}>
                      <div className={styles['yape-steps-list']}>
                        <div className={styles['yape-step-card']}>
                          <span className={styles['yape-step-number']}>1</span>
                          <div className={styles['yape-step-text']}>
                            Abre tu app <strong>Yape</strong> y escanea el código QR o digita el celular <strong>987 654 321</strong>.
                          </div>
                        </div>

                        <div className={styles['yape-step-card']}>
                          <span className={styles['yape-step-number']}>2</span>
                          <div className={styles['yape-step-text']}>
                            Transfiere el monto exacto de <strong style={{ color: '#742284', fontSize: '1rem' }}>S/ {cartTotal.toFixed(2)}</strong>.
                          </div>
                        </div>

                        <div className={styles['yape-step-card']}>
                          <span className={styles['yape-step-number']}>3</span>
                          <div className={styles['yape-step-text']}>
                            Ingresa los <strong>6 dígitos del Código de Aprobación</strong> de tu comprobante a continuación:
                          </div>
                        </div>
                      </div>

                      <div className={styles['yape-code-input-group']}>
                        <label className={styles['yape-code-label']}>Código de Aprobación (6 dígitos):</label>
                        <input
                          type="text"
                          maxLength={6}
                          className={styles['yape-code-input']}
                          placeholder="984210"
                          value={yapeCode}
                          onChange={(e) => setYapeCode(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className={styles['yape-footer-cta']}>
                    <button
                      onClick={handleProcessCheckout}
                      disabled={loading}
                      className={styles['yape-submit-btn']}
                    >
                      {loading ? (
                        <span className={styles['btn-spinner']} />
                      ) : (
                        <>
                          <span>Confirmar Yapeo de S/ {cartTotal.toFixed(2)}</span>
                          <ArrowRightIcon size={16} />
                        </>
                      )}
                    </button>
                  </div>

                </div>
              )}


              {/* OTHER GATEWAYS DEDICATED VIEW */}
              {(paymentMethod === 'stripe' || paymentMethod === 'mercadopago' || paymentMethod === 'paypal') && (
                <div className={styles['premium-card']} style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
                  <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    {paymentMethod === 'stripe' && <StripeLogoIcon height={36} />}
                    {paymentMethod === 'mercadopago' && <MercadoPagoLogoIcon height={38} />}
                    {paymentMethod === 'paypal' && <PayPalLogoIcon height={36} />}
                  </div>
                  <h2 className={styles['card-title']} style={{ border: 'none', marginBottom: '12px', justifyContent: 'center' }}>
                    Pasarela Oficial {paymentMethod === 'stripe' ? 'Stripe' : paymentMethod === 'mercadopago' ? 'Mercado Pago' : 'PayPal'}
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                    Al continuar serás redirigido al entorno seguro de checkout de {paymentMethod.toUpperCase()}.
                  </p>

                  <div style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '24px', color: 'var(--accent-color)' }}>
                    Total: S/ {cartTotal.toFixed(2)}
                  </div>

                  {paymentMethod === 'paypal' ? (
                    <div className={styles['paypal-wrapper']}>
                      <div id="paypal-button-container"></div>
                      {!paypalLoaded && <p className={styles['loading-text']}>Cargando PayPal...</p>}
                    </div>
                  ) : (
                    <button
                      onClick={handleProcessCheckout}
                      disabled={loading}
                      className={styles['checkout-submit']}
                    >
                      {loading ? <span className={styles['btn-spinner']} /> : `Ir a Checkout ${paymentMethod === 'stripe' ? 'Stripe' : 'Mercado Pago'}`}
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : (
            /* STEP 1: CHECKOUT OVERVIEW & SELECTION */
            <div className={styles['checkout-grid']}>
              {/* Summary */}
              <div className={styles['summary-section']}>
                <div className={styles['premium-card']}>
                  <h2 className={styles['card-title']}>Resumen de tu Orden</h2>
                  <div className={styles['item-list']}>
                    {cart.map((item) => (
                      <div key={item.product.id} className={styles['checkout-item']}>
                        <img src={item.product.imageUrl} alt={item.product.name} className={styles['item-img']} />
                        <div className={styles['item-details']}>
                          <span className={styles['item-name']}>{item.product.name}</span>
                          <span className={styles['item-meta']}>
                            {item.quantity} x S/ {item.product.price.toFixed(2)}
                          </span>
                        </div>
                        <span className={styles['item-subtotal']}>
                          S/ {(item.product.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className={styles['total-divider']} />

                  <div className={styles['total-row']}>
                    <span>Total a Pagar</span>
                    <span className={styles['total-price']}>S/ {cartTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Customer Details & Method Selection */}
              <div className={styles['payment-section']}>
                <div className={styles['premium-card']}>
                  <h2 className={styles['card-title']}>1. Datos del Comprador</h2>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                        Nombre Completo:
                      </label>
                      <input
                        type="text"
                        placeholder="Ej. Yosmel Riveros"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem', outline: 'none' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                        Correo Electrónico:
                      </label>
                      <input
                        type="email"
                        placeholder="Ej. cliente@ejemplo.com"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem', outline: 'none' }}
                      />
                    </div>
                  </div>

                  <h2 className={styles['card-title']}>2. Selecciona tu Método de Pago</h2>

                  <div className={styles['methods-grid']}>
                    {/* Tarjeta */}
                    <div
                      className={`${styles['method-selector']} ${paymentMethod === 'simulated_card' ? styles['selected'] : ''}`}
                      onClick={() => setPaymentMethod('simulated_card')}
                    >
                      <div className={styles['method-radio']} />
                      <div className={styles['method-info']}>
                        <div className={styles['method-header-row']}>
                          <span className={styles['method-name']} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                              <VisaLogoIcon height={22} />
                              <MasterCardLogoIcon height={24} />
                            </span>
                            Tarjeta de Crédito / Débito
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Yape / Plin */}
                    <div
                      className={`${styles['method-selector']} ${paymentMethod === 'simulated_yape' ? styles['selected'] : ''}`}
                      onClick={() => setPaymentMethod('simulated_yape')}
                    >
                      <div className={styles['method-radio']} />
                      <div className={styles['method-info']}>
                        <div className={styles['method-header-row']}>
                          <span className={styles['method-name']} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <YapeLogoIcon height={32} /> Yape / QR Móvil
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Stripe */}
                    <div
                      className={`${styles['method-selector']} ${paymentMethod === 'stripe' ? styles['selected'] : ''}`}
                      onClick={() => setPaymentMethod('stripe')}
                    >
                      <div className={styles['method-radio']} />
                      <div className={styles['method-info']}>
                        <div className={styles['method-header-row']}>
                          <span className={styles['method-name']} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <StripeLogoIcon height={26} /> Stripe Checkout
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Mercado Pago */}
                    <div
                      className={`${styles['method-selector']} ${paymentMethod === 'mercadopago' ? styles['selected'] : ''}`}
                      onClick={() => setPaymentMethod('mercadopago')}
                    >
                      <div className={styles['method-radio']} />
                      <div className={styles['method-info']}>
                        <div className={styles['method-header-row']}>
                          <span className={styles['method-name']} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <MercadoPagoLogoIcon height={28} /> Mercado Pago
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* PayPal */}
                    <div
                      className={`${styles['method-selector']} ${paymentMethod === 'paypal' ? styles['selected'] : ''}`}
                      onClick={() => setPaymentMethod('paypal')}
                    >
                      <div className={styles['method-radio']} />
                      <div className={styles['method-info']}>
                        <div className={styles['method-header-row']}>
                          <span className={styles['method-name']} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <PayPalLogoIcon height={26} /> PayPal
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>



                  <button
                    onClick={handleGoToPaymentView}
                    className={styles['checkout-submit']}
                  >
                    <span>Continuar al Pago ({paymentMethod === 'simulated_card' ? 'Tarjeta' : paymentMethod === 'simulated_yape' ? 'Yape QR' : paymentMethod === 'stripe' ? 'Stripe' : 'Mercado Pago'})</span>
                    <ArrowRightIcon size={16} />
                  </button>


                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default CheckoutPage;
