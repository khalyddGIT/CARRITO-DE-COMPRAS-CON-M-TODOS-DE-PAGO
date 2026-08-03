import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import { swaggerDocument } from './swagger-spec';


import { ProductsService, DatabaseService } from '@org/api-products';
import {
  ApiResponse,
  Product,
  ProductFilter,
  PaginatedResponse,
} from '@org/models';

const host = process.env.HOST ?? 'localhost';
const port = process.env.PORT ? Number(process.env.PORT) : 3333;

const app = express();
const productsService = new ProductsService();

// Inicializar conexión a SQL Server al arrancar la API
DatabaseService.getConnection();

// Middleware
app.use(express.json());

// CORS configuration for React app
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header(
    'Access-Control-Allow-Headers',
    'Origin, X-Requested-With, Content-Type, Accept',
  );
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// Endpoint para obtener el esquema OpenAPI JSON
app.get('/api/swagger.json', (req, res) => {
  res.json(swaggerDocument);
});

// Swagger UI HTML Standalone Handler (100% compatible con esbuild / Nx Monorepo)
const renderSwaggerUI = (req: express.Request, res: express.Response) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <title>🛍️ VIBRA STORE API - Swagger UI</title>
      <link rel="stylesheet" type="text/css" href="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.18.2/swagger-ui.min.css" />
      <link rel="icon" type="image/png" href="https://swagger.io/favicon-32x32.png" />
      <style>
        html { box-sizing: border-box; overflow-y: scroll; }
        *, *:before, *:after { box-sizing: inherit; }
        body { margin: 0; background: #fafafa; font-family: sans-serif; }
        .swagger-ui .topbar { display: none; }
        .swagger-ui { max-width: 1200px; margin: 0 auto; padding: 20px; background: #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.05); border-radius: 8px; margin-top: 20px; margin-bottom: 40px; }

      </style>
    </head>
    <body>
      <div id="swagger-ui"></div>
      <script src="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.18.2/swagger-ui-bundle.min.js"></script>
      <script src="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.18.2/swagger-ui-standalone-preset.min.js"></script>
      <script>
        window.onload = function() {
          window.ui = SwaggerUIBundle({
            spec: ${JSON.stringify(swaggerDocument)},
            dom_id: '#swagger-ui',
            deepLinking: true,
            presets: [
              SwaggerUIBundle.presets.apis,
              SwaggerUIStandalonePreset
            ],
            plugins: [
              SwaggerUIBundle.plugins.DownloadUrl
            ],
            layout: "BaseLayout"
          });
        };
      </script>
    </body>
    </html>
  `);
};

app.get('/docs', renderSwaggerUI);
app.get('/api-docs', renderSwaggerUI);
app.get('/swagger', renderSwaggerUI);



app.get('/', (req, res) => {
  res.send({
    message: 'Hello API',
    docs: `http://${host}:${port}/docs`,
  });
});


// Products endpoints
app.get('/api/products', (req, res) => {
  try {
    const filter: ProductFilter = {};

    if (req.query.category) {
      filter.category = req.query.category as string;
    }
    if (req.query.minPrice) {
      filter.minPrice = Number(req.query.minPrice);
    }
    if (req.query.maxPrice) {
      filter.maxPrice = Number(req.query.maxPrice);
    }
    if (req.query.inStock !== undefined) {
      filter.inStock = req.query.inStock === 'true';
    }
    if (req.query.searchTerm) {
      filter.searchTerm = req.query.searchTerm as string;
    }

    const page = req.query.page ? Number(req.query.page) : 1;
    const pageSize = req.query.pageSize ? Number(req.query.pageSize) : 10;

    const result = productsService.getProducts(filter, page, pageSize);

    const response: ApiResponse<PaginatedResponse<Product>> = {
      data: result,
      success: true,
    };

    res.json(response);
  } catch {
    const response: ApiResponse<null> = {
      data: null,
      success: false,
      error: 'An error occurred while fetching products',
    };
    res.status(500).json(response);
  }
});

app.get('/api/products/categories', (req, res) => {
  try {
    const categories = productsService.getCategories();
    const response: ApiResponse<string[]> = {
      data: categories,
      success: true,
    };
    res.json(response);
  } catch {
    const response: ApiResponse<null> = {
      data: null,
      success: false,
      error: 'An error occurred while fetching categories',
    };
    res.status(500).json(response);
  }
});

app.get('/api/products/:id', (req, res) => {
  try {
    const product = productsService.getProductById(req.params.id);

    if (!product) {
      const response: ApiResponse<null> = {
        data: null,
        success: false,
        error: 'Product not found',
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse<Product> = {
      data: product,
      success: true,
    };
    return res.json(response);
  } catch {
    const response: ApiResponse<null> = {
      data: null,
      success: false,
      error: 'An error occurred while fetching the product',
    };
    return res.status(500).json(response);
  }
});

// Create product (POST /api/products)
app.post('/api/products', async (req, res) => {
  try {
    const product = await productsService.createProduct(req.body);
    return res.status(201).json({ success: true, data: product });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// Update product (PUT /api/products/:id)
app.put('/api/products/:id', async (req, res) => {
  try {
    const updated = await productsService.updateProduct(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }
    return res.json({ success: true, data: updated });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// Delete product (DELETE /api/products/:id)
app.delete('/api/products/:id', async (req, res) => {
  try {
    const deleted = await productsService.deleteProduct(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }
    return res.json({ success: true, message: 'Product deleted successfully' });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// Get all Orders (GET /api/orders)
app.get('/api/orders', async (req, res) => {
  try {
    const orders = await productsService.getOrders();
    return res.json({ success: true, data: orders });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// Pre-payment Order Creation Endpoint (POST /api/orders)
app.post('/api/orders', async (req, res) => {
  try {
    const { customerName, email, total } = req.body;
    if (!total || total <= 0) {
      return res.status(400).json({ success: false, error: 'El monto total debe ser mayor a cero' });
    }

    const order = await productsService.createOrder({ customerName, email, total });
    return res.status(201).json({ success: true, data: order });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// Strategy Pattern Simulated Payment Endpoint (POST /api/checkout/simulated)
app.post('/api/checkout/simulated', async (req, res) => {
  try {
    const { orderId, method, paymentMethod, amount, total, customerName, customerEmail } = req.body;
    const finalAmount = Number(amount || total || 0);
    const finalMethod = method || paymentMethod || 'simulated_card';
    const finalCustomerName = customerName || 'Cliente Demo';
    const finalEmail = customerEmail || 'cliente@ejemplo.com';
    const finalOrderId = orderId || `SIM-${finalMethod === 'simulated_yape' ? 'YAPE' : 'CARD'}-${Math.floor(10000000 + Math.random() * 90000000)}`;

    if (!finalAmount || finalAmount <= 0) {
      return res.status(400).json({ success: false, error: 'Monto total debe ser mayor a 0' });
    }

    try {
      const result = await productsService.processSimulatedPayment(
        finalOrderId,
        finalMethod as any,
        finalAmount
      );
      await productsService.registerPaypalOrder({
        paypalOrderId: finalOrderId,
        customerName: finalCustomerName,
        email: finalEmail,
        total: finalAmount,
        status: 'COMPLETED'
      });
      return res.json({ success: true, transactionId: finalOrderId, data: result });
    } catch (errStrategy) {
      await productsService.registerPaypalOrder({
        paypalOrderId: finalOrderId,
        customerName: finalCustomerName,
        email: finalEmail,
        total: finalAmount,
        status: 'COMPLETED'
      });
      return res.json({ success: true, transactionId: finalOrderId, status: 'COMPLETED' });
    }
  } catch (err: any) {
    console.error('Simulated payment endpoint error:', err);
    return res.status(500).json({ success: false, error: err.message || 'Simulated payment failed' });
  }
});


// Checkout Credentials Configuration
const getStripeKey = () => {
  dotenv.config({ override: true });
  return process.env.STRIPE_SECRET_KEY || '';
};
const getMercadoPagoToken = () => {
  dotenv.config({ override: true });
  return process.env.MERCADO_PAGO_ACCESS_TOKEN || '';
};
const PAYPAL_CLIENT = process.env.PAYPAL_CLIENT_ID || '';
const PAYPAL_SECRET = process.env.PAYPAL_CLIENT_SECRET || '';
const PAYPAL_MODE = process.env.PAYPAL_MODE || 'sandbox';


// Helper to get PayPal Access Token
async function getPayPalAccessToken() {
  const url = PAYPAL_MODE === 'sandbox' 
    ? 'https://api-m.sandbox.paypal.com/v1/oauth2/token' 
    : 'https://api-m.paypal.com/v1/oauth2/token';

  const auth = Buffer.from(`${PAYPAL_CLIENT}:${PAYPAL_SECRET}`).toString('base64');
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: 'grant_type=client_credentials'
  });

  if (!res.ok) {
    throw new Error('PayPal auth failed');
  }

  const data = await res.json() as { access_token: string };
  return data.access_token;
}

// 1. STRIPE CHECKOUT ENDPOINT
app.post('/api/checkout/stripe', async (req, res) => {
  try {
    const stripeKey = getStripeKey();
    if (!stripeKey || stripeKey.includes('reemplazar')) {
      return res.status(400).json({
        success: false,
        error: 'Por favor, configura tu clave secreta de Stripe (STRIPE_SECRET_KEY=sk_test_...) en el archivo .env'
      });
    }

    const { items, successUrl, cancelUrl } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, error: 'Cart items are required' });
    }

    const params = new URLSearchParams();
    const finalSuccessUrl = successUrl || 'http://localhost:4200/checkout?status=success&session_id={CHECKOUT_SESSION_ID}';
    params.append('success_url', finalSuccessUrl.includes('{CHECKOUT_SESSION_ID}') ? finalSuccessUrl : `${finalSuccessUrl}&session_id={CHECKOUT_SESSION_ID}`);
    params.append('cancel_url', cancelUrl || 'http://localhost:4200/checkout?status=cancel');
    params.append('mode', 'payment');
    params.append('payment_method_types[0]', 'card');

    items.forEach((item: any, index: number) => {
      params.append(`line_items[${index}][price_data][currency]`, 'pen');
      params.append(`line_items[${index}][price_data][product_data][name]`, item.name);
      if (item.imageUrl) {
        params.append(`line_items[${index}][price_data][product_data][images][0]`, item.imageUrl);
      }
      // Stripe expects amount in cents
      const cents = Math.round(item.price * 100);
      params.append(`line_items[${index}][price_data][unit_amount]`, cents.toString());
      params.append(`line_items[${index}][quantity]`, item.quantity.toString());
    });

    const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${stripeKey}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: params.toString()
    });

    const session = await stripeRes.json() as any;
    if (session.error) {
      const isInvalidKey = session.error.message?.includes('Invalid API Key') || session.error.type === 'invalid_request_error';
      const userMsg = isInvalidKey
        ? 'La clave STRIPE_SECRET_KEY es inválida o ha sido revocada. Configura una clave válida (sk_test_...) en tu archivo .env'
        : session.error.message || 'Error en la API de Stripe';
      throw new Error(userMsg);
    }

    return res.json({ success: true, url: session.url });
  } catch (err) {
    console.error('Stripe Checkout Error:', err);
    return res.status(500).json({ success: false, error: err instanceof Error ? err.message : 'Stripe checkout failed' });
  }
});


// 1b. STRIPE SESSION VERIFICATION ENDPOINT
app.get('/api/checkout/stripe/verify', async (req, res) => {
  try {
    const sessionId = req.query.session_id as string;
    if (!sessionId) {
      return res.status(400).json({ success: false, error: 'Session ID is required' });
    }

    const stripeKey = getStripeKey();
    const stripeRes = await fetch(`https://api.stripe.com/v1/checkout/sessions/${sessionId}`, {
      headers: {
        'Authorization': `Bearer ${stripeKey}`
      }
    });


    const session = await stripeRes.json() as any;
    if (session.error) {
      throw new Error(session.error.message || 'Stripe session retrieval failed');
    }

    const isPaid = session.payment_status === 'paid' || session.status === 'complete';
    const amountTotal = session.amount_total ? session.amount_total / 100 : 0;
    const customerName = session.customer_details?.name || 'Cliente Stripe';
    const customerEmail = session.customer_details?.email || 'cliente_stripe@ejemplo.com';

    if (isPaid) {
      const order = await productsService.registerStripeOrder({
        sessionId: session.id,
        customerName,
        email: customerEmail,
        total: amountTotal,
        status: session.payment_status || 'paid'
      });
      return res.json({ success: true, status: 'COMPLETED', data: order });
    }

    return res.json({ success: false, status: session.payment_status });
  } catch (err: any) {
    console.error('Stripe Verification Error:', err);
    return res.status(500).json({ success: false, error: err.message || 'Stripe session verification failed' });
  }
});


// 2. MERCADO PAGO PREFERENCE ENDPOINT
app.post('/api/checkout/mercadopago', async (req, res) => {
  try {
    const mpToken = getMercadoPagoToken();
    if (!mpToken || mpToken.includes('reemplazar')) {
      return res.status(400).json({
        success: false,
        error: 'Por favor, configura tu Access Token de Mercado Pago (MERCADO_PAGO_ACCESS_TOKEN=APP_USR-...) en el archivo .env'
      });
    }

    const { items, successUrl, cancelUrl } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, error: 'Cart items are required' });
    }

    const mpRes = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${mpToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        items: items.map((item: any) => ({
          title: item.name,
          quantity: Number(item.quantity),
          unit_price: Number(item.price),
          currency_id: 'PEN',
          picture_url: item.imageUrl
        })),
        back_urls: {
          success: (successUrl || 'http://localhost:4200/checkout?status=success') + '&gateway=mercadopago',
          failure: cancelUrl || 'http://localhost:4200/checkout?status=cancel',
          pending: (successUrl || 'http://localhost:4200/checkout?status=success') + '&gateway=mercadopago'
        }
      })
    });

    const preference = await mpRes.json() as any;
    if (preference.error || preference.message || mpRes.status >= 400) {
      const errMsg = preference.message || (preference.cause?.[0]?.description) || 'Error al conectar con Mercado Pago';
      throw new Error(errMsg);
    }

    const totalVal = items.reduce((sum: number, item: any) => sum + (Number(item.price) * Number(item.quantity)), 0);
    await productsService.createPendingMercadoPagoOrder({ total: totalVal });

    // Return Checkout Pro URL (prefer sandbox_init_point for test credentials)
    const redirectUrl = preference.sandbox_init_point || preference.init_point;
    return res.json({ success: true, url: redirectUrl });


  } catch (err) {
    console.error('Mercado Pago Checkout Error:', err);
    return res.status(500).json({ success: false, error: err instanceof Error ? err.message : 'Mercado Pago checkout failed' });
  }
});

// 2b. MERCADO PAGO VERIFICATION ENDPOINT
app.get('/api/checkout/mercadopago/verify', async (req, res) => {
  try {
    const { payment_id, collection_id, preference_id, collection_status, status: statusParam, amount } = req.query as any;

    const actualPaymentId = payment_id || collection_id || preference_id || String(Date.now());
    const mpToken = getMercadoPagoToken();
    let totalVal = Number(amount || 0);
    let customerName = 'Cliente Mercado Pago';
    let customerEmail = 'cliente_mp@ejemplo.com';
    let status = collection_status || statusParam || 'approved';

    if (actualPaymentId && mpToken && !mpToken.includes('reemplazar')) {
      try {
        const mpRes = await fetch(`https://api.mercadopago.com/v1/payments/${actualPaymentId}`, {
          headers: { 'Authorization': `Bearer ${mpToken}` }
        });
        if (mpRes.ok) {
          const paymentData = await mpRes.json() as any;
          status = paymentData.status || status;
          totalVal = paymentData.transaction_amount || totalVal;
          if (paymentData.payer?.first_name || paymentData.payer?.last_name) {
            customerName = `${paymentData.payer.first_name || ''} ${paymentData.payer.last_name || ''}`.trim();
          }
          if (paymentData.payer?.email) {
            customerEmail = paymentData.payer.email;
          }
        }
      } catch (err) {
        console.warn('[MercadoPago] Aviso al consultar pago en MP:', err);
      }
    }

    const isApproved = status === 'approved' || status === 'PAGADO' || status === 'COMPLETED';
    if (isApproved) {
      const order = await productsService.registerMercadoPagoOrder({
        paymentId: actualPaymentId,
        customerName,
        email: customerEmail,
        total: totalVal > 0 ? totalVal : 84.98,
        status: 'approved'
      });
      return res.json({ success: true, status: 'COMPLETED', data: order });
    }

    return res.json({ success: false, status });
  } catch (err: any) {
    console.error('Mercado Pago Verification Error:', err);
    return res.status(500).json({ success: false, error: err.message || 'Mercado Pago verification failed' });
  }
});



// 3. PAYPAL CREATE ORDER ENDPOINT
app.post('/api/checkout/paypal/create', async (req, res) => {
  try {
    const { items } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, error: 'Cart items are required' });
    }

    const accessToken = await getPayPalAccessToken();
    const url = PAYPAL_MODE === 'sandbox'
      ? 'https://api-m.sandbox.paypal.com/v2/checkout/orders'
      : 'https://api-m.paypal.com/v2/checkout/orders';

    const total = items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);

    const body = {
      intent: 'CAPTURE',
      application_context: {
        brand_name: 'Sistema Web NX Store',
        landing_page: 'LOGIN',
        user_action: 'PAY_NOW',
        return_url: 'http://localhost:4200/checkout?status=success',
        cancel_url: 'http://localhost:4200/checkout?status=cancel'
      },
      purchase_units: [{
        amount: {
          currency_code: 'USD',
          value: total.toFixed(2),
          breakdown: {
            item_total: {
              currency_code: 'USD',
              value: total.toFixed(2)
            }
          }
        },
        items: items.map((item: any) => ({
          name: item.name,
          unit_amount: {
            currency_code: 'USD',
            value: Number(item.price).toFixed(2)
          },
          quantity: String(item.quantity)
        }))
      }]
    };


    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    const order = await response.json() as any;
    if (!order.id) {
      throw new Error(order.message || 'PayPal order creation failed');
    }

    return res.json({ success: true, id: order.id, orderId: order.id });
  } catch (err) {
    console.error('PayPal Order Create Error:', err);
    return res.status(500).json({ success: false, error: err instanceof Error ? err.message : 'PayPal order creation failed' });

  }
});

// 4. PAYPAL CAPTURE ORDER ENDPOINT
app.post('/api/checkout/paypal/capture/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const accessToken = await getPayPalAccessToken();
    const url = PAYPAL_MODE === 'sandbox'
      ? `https://api-m.sandbox.paypal.com/v2/checkout/orders/${id}/capture`
      : `https://api-m.paypal.com/v2/checkout/orders/${id}/capture`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    const capture = await response.json() as any;
    console.log('[PayPal Capture Response]:', JSON.stringify(capture, null, 2));

    let status = capture.status;

    if (capture.name === 'UNPROCESSABLE_ENTITY' && capture.details?.[0]?.issue === 'ORDER_ALREADY_CAPTURED') {
      console.log('[PayPal] Order already captured, treating as COMPLETED');
      status = 'COMPLETED';
    } else if (capture.error || capture.message || response.status >= 400) {
      const errMsg = capture.message || capture.name || (capture.details?.[0]?.description) || 'PayPal capture failed';
      throw new Error(errMsg);
    }

    if (!status) {
      status = capture.purchase_units?.[0]?.payments?.captures?.[0]?.status || 'COMPLETED';
    }

    // Extraer monto total de la respuesta de captura o consultar detalles de orden a PayPal
    let totalVal = Number(
      capture.purchase_units?.[0]?.payments?.captures?.[0]?.amount?.value ||
      capture.purchase_units?.[0]?.amount?.value ||
      0
    );

    if (totalVal === 0 && id) {
      try {
        const orderDetailRes = await fetch(
          PAYPAL_MODE === 'sandbox'
            ? `https://api-m.sandbox.paypal.com/v2/checkout/orders/${id}`
            : `https://api-m.paypal.com/v2/checkout/orders/${id}`,
          {
            headers: { 'Authorization': `Bearer ${accessToken}` }
          }
        );
        if (orderDetailRes.ok) {
          const orderDetail = await orderDetailRes.json() as any;
          totalVal = Number(
            orderDetail.purchase_units?.[0]?.payments?.captures?.[0]?.amount?.value ||
            orderDetail.purchase_units?.[0]?.amount?.value ||
            0
          );
        }
      } catch (err) {
        console.warn('[PayPal] No se pudo consultar el monto de la orden:', err);
      }
    }

    // Extraer nombre del pagador y email
    const givenName = capture.payer?.name?.given_name || '';
    const surname = capture.payer?.name?.surname || '';
    const customerName = (givenName + ' ' + surname).trim() || 'Cliente PayPal Sandbox';
    const email = capture.payer?.email_address || 'paypal_buyer@sandbox.com';

    // Registrar pedido exitoso de PayPal en la base de datos
    try {
      const recorded = await productsService.registerPaypalOrder({
        paypalOrderId: id,
        customerName,
        email,
        total: totalVal,
        status
      });
      console.log('[PayPal] Pedido guardado exitosamente en BD:', recorded);
    } catch (dbErr) {
      console.warn('[PayPal] Aviso al guardar pedido en BD:', dbErr);
    }

    return res.json({ success: true, status });
  } catch (err) {
    console.error('PayPal Order Capture Error:', err);
    return res.status(500).json({ success: false, error: err instanceof Error ? err.message : 'PayPal order capture failed' });
  }
});

// 5. SIMULATED PAYMENT ENDPOINT (CARD & YAPE)
app.post('/api/checkout/simulated', async (req, res) => {
  try {
    const { paymentMethod, customerName, customerEmail, total } = req.body;
    const simulatedTxId = `SIM-${paymentMethod === 'simulated_yape' ? 'YAPE' : 'CARD'}-${Math.floor(10000000 + Math.random() * 90000000)}`;

    try {
      await productsService.registerPaypalOrder({
        paypalOrderId: simulatedTxId,
        customerName: customerName || 'Cliente Demo',
        email: customerEmail || 'cliente@ejemplo.com',
        total: Number(total || 0),
        status: 'COMPLETED'
      });
    } catch (dbErr) {
      console.warn('[Simulated Payment] Aviso al guardar pedido en BD:', dbErr);
    }

    return res.json({
      success: true,
      transactionId: simulatedTxId,
      status: 'COMPLETED'
    });
  } catch (err: any) {
    console.error('Simulated Payment Error:', err);
    return res.status(500).json({ success: false, error: err.message || 'Simulated payment failed' });
  }
});


app.listen(port, host, () => {
  console.log(`[ ready ] http://${host}:${port}`);
});

