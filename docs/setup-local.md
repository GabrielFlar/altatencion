# 🛠️ AltaAtención – Setup Local en Windows

Guía paso a paso para levantar el entorno de desarrollo en tu máquina Windows.

---

## 1. Requisitos previos

| Software | Versión | Descarga |
|----------|---------|----------|
| **Node.js** | 20 LTS o superior | [https://nodejs.org](https://nodejs.org) (instalador .msi) |
| **MySQL** | 8.0+ | [https://dev.mysql.com/downloads/installer/](https://dev.mysql.com/downloads/installer/) |
| **Git** | Cualquiera | [https://git-scm.com](https://git-scm.com) |

> **IMPORTANTE:** Descarga el **MySQL Installer for Windows** (versión "Full" o "Web"). Durante la instalación elige **"Developer Default"** que instala MySQL Server + MySQL Workbench + MySQL Shell.

---

## 2. Instalar MySQL en Windows

### Paso a paso en el instalador:

1. Ejecuta `mysql-installer-web-community-8.x.x.msi`
2. Selecciona **Developer Default**
3. En configuración del server:
   - **Port**: `3306` (dejar default)
   - **Authentication**: usa `caching_sha2_password`
4. **Crea tu contraseña de root** — apúntala, la vas a necesitar
5. Deja que se cree como **servicio de Windows** (se inicia automáticamente)
6. Finaliza la instalación

### Verificar que MySQL funciona:

```powershell
mysql -u root -p
```

> Si `mysql` no se reconoce, agrega al PATH: `C:\Program Files\MySQL\MySQL Server 8.0\bin`

---

## 3. Crear la base de datos

Dentro del prompt de MySQL (`mysql>`):

```sql
CREATE DATABASE altatencion_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER 'altatencion_user'@'localhost' IDENTIFIED BY 'AltaAtencion2026!';
GRANT ALL PRIVILEGES ON altatencion_db.* TO 'altatencion_user'@'localhost';
FLUSH PRIVILEGES;

SHOW DATABASES;
```

---

## 4. Crear las tablas

```sql
USE altatencion_db;
```

Luego ejecuta el script SQL completo que está en: `d:\altatencion\backend\src\config\schema.sql`

---

## 5. Insertar datos de prueba

Ejecuta: `d:\altatencion\backend\src\config\seed.sql`

---

## 6. Inicializar el Backend

```powershell
cd d:\altatencion\backend
npm init -y
npm install express mysql2 sequelize dotenv cors helmet bcryptjs jsonwebtoken multer express-rate-limit joi cookie-parser
npm install --save-dev nodemon
```

### Crear `.env` en `d:\altatencion\backend\.env`:

```env
PORT=3001
NODE_ENV=development
DB_HOST=localhost
DB_PORT=3306
DB_NAME=altatencion_db
DB_USER=altatencion_user
DB_PASS=AltaAtencion2026!
JWT_SECRET=tu_clave_secreta_muy_larga_cambiar_en_prod_2026
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=524288000
```

> **ADVERTENCIA:** Agrega `.env` a tu `.gitignore`.

---

## 7. Verificar conexión

```powershell
node -e "const mysql=require('mysql2/promise');(async()=>{const c=await mysql.createConnection({host:'localhost',user:'altatencion_user',password:'AltaAtencion2026!',database:'altatencion_db'});const[r]=await c.query('SHOW TABLES');console.log('Conexion exitosa. Tablas:',r.map(r=>Object.values(r)[0]));await c.end()})()"
```

---

## 8. Estructura de la BD

```
Cliente (customers)
  └── Motor 1 (motors) — status: en_proceso
  │     ├── Trabajo 1 (motor_works)
  │     ├── Foto/Video (media)
  │     └── Orden (repair_orders)
  └── Motor 2 (motors) — status: completado
```

---

## Comandos rápidos

```powershell
net start MySQL80                              # Iniciar MySQL
mysql -u altatencion_user -p altatencion_db     # Entrar a la BD
cd d:\altatencion\backend && npm install        # Instalar dependencias
npm run dev                                     # Iniciar backend
```
