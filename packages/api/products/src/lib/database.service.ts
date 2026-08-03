import 'dotenv/config';
import mssql from 'mssql';

export class DatabaseService {
  private static pool: mssql.ConnectionPool | null = null;
  private static isConnected = false;

  public static async getConnection(): Promise<mssql.ConnectionPool | null> {
    if (this.pool && this.isConnected) {
      return this.pool;
    }

    const targetDbName = process.env.DB_NAME || 'SistemaWebBD';
    const serverHost = process.env.DB_SERVER || 'localhost';
    const dbUser = process.env.DB_USER || 'sa';
    const dbPassword = process.env.DB_PASSWORD || 'root';
    const dbPort = process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : undefined;

    // 1. Conectar a 'master' para crear la BD 'SistemaWebBD' si aún no existe
    try {
      const masterConfig: mssql.config = {
        user: dbUser,
        password: dbPassword,
        server: serverHost,
        port: dbPort,
        database: 'master',
        options: {
          encrypt: false,
          trustServerCertificate: true,
          connectTimeout: 5000,
        },
      };

      console.log(`[SQLServer] Conectando a la instancia SQL Server '${serverHost}' con usuario '${dbUser}'...`);
      const masterPool = await new mssql.ConnectionPool(masterConfig).connect();
      await masterPool.request().query(`
        IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = '${targetDbName}')
        BEGIN
          CREATE DATABASE [${targetDbName}];
        END
      `);
      await masterPool.close();
      console.log(`[SQLServer] Base de datos '${targetDbName}' verificada/creada exitosamente en el servidor SQL.`);
    } catch (err: any) {
      console.warn(`[SQLServer] Aviso al verificar/crear la BD en master: ${err.message}`);
    }

    // 2. Conectar a la base de datos objetivo 'SistemaWebBD'
    const config: mssql.config = {
      user: dbUser,
      password: dbPassword,
      server: serverHost,
      port: dbPort,
      database: targetDbName,
      options: {
        encrypt: false,
        trustServerCertificate: true,
        connectTimeout: 5000,
      },
    };

    try {
      this.pool = await new mssql.ConnectionPool(config).connect();
      this.isConnected = true;
      console.log(`[SQLServer] ¡Conexión exitosa a la base de datos '${targetDbName}'!`);
      await this.initTables();
      return this.pool;
    } catch (err: any) {
      console.error(`[SQLServer] Error de conexión: ${err.message} [Servidor: ${serverHost}${dbPort ? ':' + dbPort : ''}, User: ${dbUser}]`);
      console.warn(`[SQLServer] Utilizando modo memoria de respaldo.`);
      this.isConnected = false;
      this.pool = null;
      return null;
    }
  }

  private static async initTables() {
    if (!this.pool) return;
    try {
      await this.pool.request().query(`
        IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='productos' AND xtype='U')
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

        IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='pedidos' AND xtype='U')
        CREATE TABLE pedidos (
          id NVARCHAR(100) PRIMARY KEY,
          cliente_nombre NVARCHAR(255),
          email NVARCHAR(255),
          total DECIMAL(18, 2) NOT NULL,
          estado NVARCHAR(50) NOT NULL DEFAULT 'PENDIENTE',
          fecha_creacion DATETIME DEFAULT GETDATE()
        );

        IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='transacciones' AND xtype='U')
        CREATE TABLE transacciones (
          id NVARCHAR(100) PRIMARY KEY,
          pedido_id NVARCHAR(100) NOT NULL,
          pasarela NVARCHAR(50) NOT NULL,
          transaccion_id NVARCHAR(255) NOT NULL,
          monto DECIMAL(18, 2) NOT NULL,
          estado NVARCHAR(50) NOT NULL,
          fecha_creacion DATETIME DEFAULT GETDATE()
        );

        -- Insertar datos iniciales si la tabla de productos está vacía
        IF NOT EXISTS (SELECT TOP 1 * FROM productos)
        BEGIN
          INSERT INTO productos (id, nombre, descripcion, precio, categoria, imagen_url, en_stock, valoracion, resenas_count)
          VALUES 
          ('1', N'Auriculares Inalámbricos Bluetooth', N'Auriculares premium con cancelación de ruido y 30h de batería', 199.99, N'Electrónica', N'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500', 1, 4.5, 234),
          ('2', N'Reloj Inteligente Pro', N'Monitoreo cardiaco, GPS y notificaciones', 349.99, N'Electrónica', N'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500', 1, 4.3, 189),
          ('3', N'Camiseta de Algodón Orgánico', N'Camiseta suave y sostenible', 29.99, N'Ropa', N'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500', 1, 4.7, 92),
          ('4', N'Botella de Agua de Acero Inoxidable', N'Mantiene bebidas frías por 24h', 24.99, N'Hogar y Cocina', N'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500', 1, 4.6, 412);
        END
      `);
      console.log('[SQLServer] Tablas (productos, pedidos, transacciones) creadas y pobladas con datos en SQL Server.');
    } catch (err: any) {
      console.error('[SQLServer] Error al inicializar tablas:', err.message);
    }
  }
}
