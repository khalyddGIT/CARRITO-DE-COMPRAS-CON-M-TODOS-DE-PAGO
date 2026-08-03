CREATE DATABASE SistemaWebBD;
USE SistemaWebBD;

CREATE TABLE productos (
  id NVARCHAR(100) PRIMARY KEY,
  nombre NVARCHAR(255) NOT NULL,
  descripcion NVARCHAR(MAX),
  precio DECIMAL(18, 2) NOT NULL,
  categoria NVARCHAR(100),
  imagen_url NVARCHAR(MAX),
  en_stock BIT DEFAULT 1,
  valoracion DECIMAL(3, 1) DEFAULT 4.5,
  resenas_count INT DEFAULT 10
);

CREATE TABLE pedidos (
  id NVARCHAR(100) PRIMARY KEY,
  cliente_nombre NVARCHAR(255),
  email NVARCHAR(255),
  total DECIMAL(18, 2) NOT NULL,
  estado NVARCHAR(50) NOT NULL DEFAULT 'PENDIENTE',
  fecha_creacion DATETIME DEFAULT GETDATE()
);

CREATE TABLE transacciones (
  id NVARCHAR(100) PRIMARY KEY,
  pedido_id NVARCHAR(100) NOT NULL,
  pasarela NVARCHAR(50) NOT NULL,
  transaccion_id NVARCHAR(255) NOT NULL,
  monto DECIMAL(18, 2) NOT NULL,
  estado NVARCHAR(50) NOT NULL,
  fecha_creacion DATETIME DEFAULT GETDATE(),
  CONSTRAINT FK_transacciones_pedidos FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO productos (id, nombre, descripcion, precio, categoria, imagen_url, en_stock, valoracion, resenas_count)
VALUES 
('1', N'Auriculares Inalámbricos Bluetooth', N'Auriculares premium con cancelación de ruido y 30h de batería', 199.99, N'Electrónica', N'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500', 1, 4.5, 234),
('2', N'Reloj Inteligente Pro', N'Monitoreo cardiaco, GPS y notificaciones', 349.99, N'Electrónica', N'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500', 1, 4.3, 189),
('3', N'Camiseta de Algodón Orgánico', N'Camiseta suave y sostenible', 29.99, N'Ropa', N'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500', 1, 4.7, 92),
('4', N'Botella de Agua de Acero Inoxidable', N'Mantiene bebidas frías por 24h', 24.99, N'Hogar y Cocina', N'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500', 1, 4.6, 412);



select * from productos;
select * from pedidos;
select * from transacciones;
