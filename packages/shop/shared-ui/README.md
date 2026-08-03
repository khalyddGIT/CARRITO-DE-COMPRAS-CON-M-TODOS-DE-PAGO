# 🎨 `@org/shared-ui`

Librería de componentes UI reutilizables del Frontend para la tienda **VIBRA STORE**. Proporciona componentes visuales compartidos mapeados al sistema de diseño **Vermilion System**.

---

## 📦 Componentes Incluidos

| Componente | Descripción |
| :--- | :--- |
| **`ProductCard`** | Tarjeta de producto interactiva con previsualización de imagen, badge de estado de stock, precio en Soles (S/) y botón directo para agregar al carrito. |
| **`ProductGrid`** | Rejilla responsiva adaptativa para renderizar colecciones de tarjetas de productos. |
| **`LoadingSpinner`** | Indicador visual animado para estados de carga durante peticiones a la API. |
| **`ErrorMessage`** | Alerta de error elegante para notificar fallos de conexión o base de datos al usuario. |

---

## 💻 Ejemplo de Uso

```tsx
import { ProductCard, ProductGrid, LoadingSpinner } from '@org/shared-ui';

export function CatalogSection({ products, loading, onAddToCart }) {
  if (loading) return <LoadingSpinner size="large" />;

  return (
    <ProductGrid>
      {products.map((product) => (
        <ProductCard 
          key={product.id} 
          product={product} 
          onAddToCart={onAddToCart} 
        />
      ))}
    </ProductGrid>
  );
}
```

---

## 🧪 Pruebas Unitarias

Para ejecutar la suite de pruebas unitarias de esta librería con **Vitest**:

```bash
npx nx test @org/shared-ui
```
