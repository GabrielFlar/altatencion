# AltaAtención – SaaS para Talleres de Reparación de Motores

## Estructura del proyecto

```
altatencion/
├── frontend/
│   ├── public/                  # Assets estáticos (favicon, imágenes)
│   └── src/
│       ├── pages/
│       │   ├── auth/            # Login, registro, reset
│       │   │   ├── login.html
│       │   │   ├── register.html
│       │   │   └── reset-password.html
│       │   ├── dashboard/       # Panel principal (por rol)
│       │   └── landing/         # Landing page pública
│       ├── components/
│       │   ├── ui/              # Botones, inputs, modales, badges
│       │   ├── layout/          # Navbar, sidebar, footer
│       │   └── forms/           # Formularios reutilizables
│       ├── styles/
│       │   ├── variables.css    # Tokens de diseño
│       │   ├── reset.css        # Normalización
│       │   ├── components.css   # Componentes neumorphism
│       │   ├── utilities.css    # Helpers y animaciones
│       │   └── auth.css         # Estilos de autenticación
│       ├── utils/               # Helpers JS (validación, fetch, storage)
│       ├── hooks/               # Custom hooks (si se usa framework)
│       └── context/             # Estado global (Auth, Theme)
├── backend/
│   └── src/
│       ├── controllers/         # Lógica de negocio
│       ├── routes/              # Definición de endpoints
│       ├── middleware/          # Auth, roles, rate-limit, cors
│       ├── models/              # Modelos de BD (ORM)
│       ├── utils/               # Helpers (JWT, emails, etc.)
│       └── config/              # DB, variables de entorno
└── docs/                        # Documentación
```

---

## Stack tecnológico recomendado

| Capa        | Tecnología          | Justificación                         |
|-------------|---------------------|---------------------------------------|
| Frontend    | HTML/CSS/Vanilla JS → React (fase 2) | Arranque rápido, migración fácil |
| Estilos     | CSS Neumorphism personalizado | Sin dependencias externas       |
| Backend     | Node.js + Express   | Liviano, rápido, gran ecosistema       |
| Base de datos | MySQL + Sequelize | Compatible con Hostinger, relacional  |
| Auth        | JWT + Refresh Token | Stateless, seguro, escalable          |
| Correos     | Nodemailer + SMTP   | Reset de contraseña, notificaciones   |
| Despliegue  | Hostinger VPS       | Control total, soporte cPanel         |

---

## Diseño de base de datos

### Tablas principales

```sql
-- Usuarios del sistema
CREATE TABLE users (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  name         VARCHAR(150) NOT NULL,
  email        VARCHAR(255) UNIQUE NOT NULL,
  password     VARCHAR(255) NOT NULL,           -- bcrypt hash
  role         ENUM('admin','worker','client') DEFAULT 'client',
  is_active    BOOLEAN DEFAULT TRUE,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Clientes del taller
CREATE TABLE customers (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  user_id      INT REFERENCES users(id),
  company_name VARCHAR(200),
  phone        VARCHAR(20),
  address      TEXT,
  rfc          VARCHAR(20),
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Órdenes de reparación
CREATE TABLE repair_orders (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  order_number VARCHAR(20) UNIQUE NOT NULL,    -- ej: ORD-2024-001
  customer_id  INT REFERENCES customers(id),
  worker_id    INT REFERENCES users(id),
  vehicle_brand VARCHAR(100),
  vehicle_model VARCHAR(100),
  vehicle_year  INT,
  engine_serial VARCHAR(100),
  problem_desc TEXT NOT NULL,
  status       ENUM('pending','in_progress','completed','cancelled') DEFAULT 'pending',
  estimated_cost DECIMAL(10,2),
  final_cost   DECIMAL(10,2),
  notes        TEXT,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  completed_at TIMESTAMP NULL
);

-- Historial de cambios de órdenes
CREATE TABLE order_history (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  order_id     INT REFERENCES repair_orders(id),
  user_id      INT REFERENCES users(id),
  action       VARCHAR(100) NOT NULL,
  old_value    TEXT,
  new_value    TEXT,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Inventario de piezas
CREATE TABLE inventory (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  sku          VARCHAR(50) UNIQUE NOT NULL,
  name         VARCHAR(200) NOT NULL,
  description  TEXT,
  category     VARCHAR(100),
  quantity     INT DEFAULT 0,
  min_stock    INT DEFAULT 5,               -- alerta de bajo inventario
  unit_cost    DECIMAL(10,2),
  unit_price   DECIMAL(10,2),
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Piezas usadas en órdenes
CREATE TABLE order_parts (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  order_id     INT REFERENCES repair_orders(id),
  inventory_id INT REFERENCES inventory(id),
  quantity     INT NOT NULL,
  unit_price   DECIMAL(10,2) NOT NULL
);

-- Tokens de refresco JWT
CREATE TABLE refresh_tokens (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  user_id      INT REFERENCES users(id),
  token        VARCHAR(512) UNIQUE NOT NULL,
  expires_at   TIMESTAMP NOT NULL,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## Endpoints API (REST)

### Auth
| Método | Endpoint                  | Descripción                    | Acceso  |
|--------|---------------------------|--------------------------------|---------|
| POST   | `/api/auth/login`         | Inicio de sesión               | Público |
| POST   | `/api/auth/register`      | Registro de cliente            | Público |
| POST   | `/api/auth/logout`        | Cerrar sesión (revoca token)   | Auth    |
| POST   | `/api/auth/refresh`       | Renovar access token           | Auth    |
| POST   | `/api/auth/forgot-password` | Enviar correo de reset       | Público |
| POST   | `/api/auth/reset-password`  | Cambiar contraseña con token | Público |

### Usuarios
| Método | Endpoint              | Descripción             | Acceso |
|--------|-----------------------|-------------------------|--------|
| GET    | `/api/users`          | Listar usuarios         | Admin  |
| GET    | `/api/users/:id`      | Ver usuario             | Admin  |
| PUT    | `/api/users/:id`      | Actualizar usuario      | Admin  |
| DELETE | `/api/users/:id`      | Desactivar usuario      | Admin  |

### Órdenes de reparación
| Método | Endpoint                   | Descripción              | Acceso           |
|--------|----------------------------|--------------------------|------------------|
| GET    | `/api/orders`              | Listar órdenes           | Admin, Worker    |
| GET    | `/api/orders/:id`          | Ver orden específica     | Admin, Worker, Client (propias) |
| POST   | `/api/orders`              | Crear orden              | Admin            |
| PUT    | `/api/orders/:id`          | Actualizar orden         | Admin, Worker    |
| PUT    | `/api/orders/:id/status`   | Cambiar estado           | Admin, Worker    |
| GET    | `/api/orders/:id/history`  | Historial de cambios     | Admin, Worker    |

### Inventario
| Método | Endpoint              | Descripción              | Acceso |
|--------|-----------------------|--------------------------|--------|
| GET    | `/api/inventory`      | Listar piezas            | Admin, Worker |
| POST   | `/api/inventory`      | Agregar pieza            | Admin  |
| PUT    | `/api/inventory/:id`  | Actualizar pieza         | Admin  |
| DELETE | `/api/inventory/:id`  | Eliminar pieza           | Admin  |
| GET    | `/api/inventory/low-stock` | Alertas bajo stock  | Admin  |

### Dashboard
| Método | Endpoint              | Descripción              | Acceso |
|--------|-----------------------|--------------------------|--------|
| GET    | `/api/dashboard/metrics` | Métricas generales    | Admin  |
| GET    | `/api/dashboard/worker`  | Resumen del trabajador| Worker |
| GET    | `/api/dashboard/client`  | Estado de reparaciones| Client |

---

## Flujo de autenticación (JWT)

```
1. Usuario POST /api/auth/login  →  { email, password }
2. Backend valida credenciales con bcrypt
3. Si OK → genera:
   - accessToken  (JWT, expira en 15min)
   - refreshToken (opaco, guardado en BD, expira 7 días)
4. refreshToken se envía en httpOnly cookie
5. accessToken se guarda en memoria (no localStorage)
6. Cada petición privada → Authorization: Bearer <accessToken>
7. Al expirar → POST /api/auth/refresh (con cookie)
8. Logout → borra cookie + invalida refreshToken en BD
```

---

## Seguridad implementada

- **Bcrypt** para hashing de contraseñas (cost factor 12)
- **JWT** con expiración corta (15min access)
- **httpOnly cookies** para refreshToken (anti-XSS)
- **CORS** configurado por origen explícito
- **Rate limiting** en rutas de auth (5 intentos / 15min)
- **Helmet.js** para headers HTTP seguros
- **Validación** con Joi en todas las entradas
- **Prepared statements** vía Sequelize (anti-SQLi)

---

## Guía de despliegue en Hostinger

1. **Hosting VPS** (Ubuntu 22.04 mínimo)
2. Instalar: Node.js 20+, MySQL 8, Nginx, PM2
3. Frontend: servir como archivos estáticos con Nginx
4. Backend: correr con `pm2 start server.js --name altatencion`
5. Nginx como reverse proxy → `proxy_pass http://localhost:3001`
6. SSL con Let's Encrypt (`certbot --nginx`)
7. Variables de entorno en `.env` (nunca en git)
8. Backups automáticos de MySQL con cron

---

## Fases de desarrollo sugeridas

| Fase | Descripción                          | Tiempo est. |
|------|--------------------------------------|-------------|
| 1    | Auth + Login/Register/Reset          | 1 semana    |
| 2    | Dashboard base + órdenes de trabajo  | 2 semanas   |
| 3    | Inventario + gestión de clientes     | 1 semana    |
| 4    | Landing page pública                 | 1 semana    |
| 5    | Reportes + métricas + notificaciones | 2 semanas   |
| 6    | QA, pruebas y despliegue prod        | 1 semana    |
