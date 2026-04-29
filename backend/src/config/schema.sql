-- ══════════════════════════════════════════════════
-- AltaAtención — Esquema de Base de Datos
-- Ejecutar con: mysql -u root -p altatencion_db < schema.sql
-- ══════════════════════════════════════════════════

-- USUARIOS DEL SISTEMA
CREATE TABLE IF NOT EXISTS users (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  name         VARCHAR(150) NOT NULL,
  email        VARCHAR(255) UNIQUE NOT NULL,
  password     VARCHAR(255) NOT NULL,
  role         ENUM('admin','worker','client') DEFAULT 'client',
  is_active    BOOLEAN DEFAULT TRUE,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- CLIENTES DEL TALLER
CREATE TABLE IF NOT EXISTS customers (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  user_id      INT,
  company_name VARCHAR(200),
  contact_name VARCHAR(200) NOT NULL,
  phone        VARCHAR(20),
  email        VARCHAR(255),
  address      TEXT,
  rfc          VARCHAR(20),
  notes        TEXT,
  is_active    BOOLEAN DEFAULT TRUE,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- MOTORES (cada cliente puede tener N motores)
CREATE TABLE IF NOT EXISTS motors (
  id              INT PRIMARY KEY AUTO_INCREMENT,
  customer_id     INT NOT NULL,
  brand           VARCHAR(100) NOT NULL,
  model           VARCHAR(100) NOT NULL,
  serial_number   VARCHAR(100),
  year            INT,
  horsepower      VARCHAR(50),
  vehicle_brand   VARCHAR(100),
  vehicle_model   VARCHAR(100),
  vehicle_plates  VARCHAR(20),
  problem_desc    TEXT,
  status          ENUM('diagnostico','en_proceso','esperando_piezas','completado','entregado','cancelado') DEFAULT 'diagnostico',
  notes           TEXT,
  received_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at    TIMESTAMP NULL,
  delivered_at    TIMESTAMP NULL,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);

-- EXPEDIENTE DE TRABAJOS (lo que se le hizo a cada motor)
CREATE TABLE IF NOT EXISTS motor_works (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  motor_id     INT NOT NULL,
  worker_id    INT,
  title        VARCHAR(200) NOT NULL,
  description  TEXT,
  work_type    ENUM('diagnostico','reparacion','reemplazo','ajuste','limpieza','otro') DEFAULT 'reparacion',
  cost         DECIMAL(10,2) DEFAULT 0.00,
  duration_hrs DECIMAL(5,2),
  work_date    DATE NOT NULL,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (motor_id) REFERENCES motors(id) ON DELETE CASCADE,
  FOREIGN KEY (worker_id) REFERENCES users(id) ON DELETE SET NULL
);

-- ARCHIVOS MULTIMEDIA (fotos y videos por motor)
CREATE TABLE IF NOT EXISTS media (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  motor_id     INT NOT NULL,
  work_id      INT,
  uploaded_by  INT,
  file_name    VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  file_path    VARCHAR(500) NOT NULL,
  file_type    ENUM('image','video','document') NOT NULL,
  mime_type    VARCHAR(100),
  file_size    BIGINT DEFAULT 0,
  caption      VARCHAR(500),
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (motor_id) REFERENCES motors(id) ON DELETE CASCADE,
  FOREIGN KEY (work_id) REFERENCES motor_works(id) ON DELETE SET NULL,
  FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
);

-- ÓRDENES DE REPARACIÓN (cotización/factura)
CREATE TABLE IF NOT EXISTS repair_orders (
  id             INT PRIMARY KEY AUTO_INCREMENT,
  order_number   VARCHAR(20) UNIQUE NOT NULL,
  motor_id       INT NOT NULL,
  customer_id    INT NOT NULL,
  worker_id      INT,
  estimated_cost DECIMAL(10,2),
  final_cost     DECIMAL(10,2),
  status         ENUM('cotizacion','aprobada','en_proceso','completada','cancelada') DEFAULT 'cotizacion',
  notes          TEXT,
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  completed_at   TIMESTAMP NULL,
  FOREIGN KEY (motor_id) REFERENCES motors(id) ON DELETE CASCADE,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  FOREIGN KEY (worker_id) REFERENCES users(id) ON DELETE SET NULL
);

-- HISTORIAL DE ACTIVIDAD
CREATE TABLE IF NOT EXISTS activity_log (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  user_id      INT,
  entity_type  ENUM('motor','customer','order','media','user') NOT NULL,
  entity_id    INT NOT NULL,
  action       VARCHAR(100) NOT NULL,
  details      TEXT,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- INVENTARIO DE PIEZAS
CREATE TABLE IF NOT EXISTS inventory (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  sku          VARCHAR(50) UNIQUE NOT NULL,
  name         VARCHAR(200) NOT NULL,
  description  TEXT,
  category     VARCHAR(100),
  quantity     INT DEFAULT 0,
  min_stock    INT DEFAULT 5,
  unit_cost    DECIMAL(10,2),
  unit_price   DECIMAL(10,2),
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- PIEZAS USADAS EN TRABAJOS
CREATE TABLE IF NOT EXISTS work_parts (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  work_id      INT NOT NULL,
  inventory_id INT NOT NULL,
  quantity     INT NOT NULL,
  unit_price   DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (work_id) REFERENCES motor_works(id) ON DELETE CASCADE,
  FOREIGN KEY (inventory_id) REFERENCES inventory(id) ON DELETE CASCADE
);

-- REFRESH TOKENS (autenticación JWT)
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  user_id      INT NOT NULL,
  token        VARCHAR(512) UNIQUE NOT NULL,
  expires_at   TIMESTAMP NOT NULL,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
