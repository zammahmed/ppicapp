# Custom ERP - Secure Role-Based User Management

Production-ready foundation for authentication, permission-based RBAC, user management, and real-time updates.

CREATE DATABASE IF NOT EXISTS ppicapp
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'ppicapp_user'@'localhost'
IDENTIFIED BY 'ppic123456789';

GRANT ALL PRIVILEGES ON ppicapp.* 
TO 'ppicapp_user'@'localhost';

FLUSH PRIVILEGES;

## Architecture

- Backend: Node.js, Express 5, Sequelize, MySQL, Socket.IO
- Frontend: Vue 3 Composition API, Vite, Pinia, Vue Router, Tailwind CSS
- Authentication: short-lived JWT access cookie plus rotating refresh cookie; refresh tokens are stored as SHA-256 hashes
- Authorization: database roles, permissions, and role-permission assignments; backend middleware independently enforces every action
- Deployment: same-origin or reverse-proxy deployment is recommended. Cross-origin deployment requires a CORS allowlist and HTTPS/Secure cookies.

## Database relationships

- `Role` has many `User` records.
- `Role` and `Permission` use a many-to-many `RolePermission` relation.
- `User` has many refresh tokens and audit logs.
- Deleting a user is a soft delete (`deletedAt`) while sensitive actions are recorded in `AuditLog`.

## Role restrictions

- Administrators have every permission.
- PPIC, Engineering, Logistic, and Production managers are restricted to their own department.
- Managers may create/update/activate/deactivate/reset passwords for users in their department but cannot assign administrator roles or modify administrators.
- Staff and Sales Admin receive dashboard and self-profile/password permissions.
- Frontend permissions are only for navigation and UX; backend permissions are authoritative.

## Development setup

1. Install dependencies:

   ```bash
   npm run install:all
   ```

2. Configure and migrate the backend:

   ```bash
   cp backend/.env.example backend/.env
   cd backend
   npm run migrate
   npm run seed
   ```

3. Start both applications in separate terminals:

   ```bash
   npm run dev
   npm run dev:frontend
   ```

The backend runs at `http://localhost:4000`; the frontend runs at `http://localhost:5173`.

## Tests

```bash
npm test
npm run build
```

## Production

Set strong unique JWT secrets and change all initial administrator environment values. Use HTTPS, set `NODE_ENV=production`, configure an explicit `CORS_ORIGIN`, use a restricted MySQL account with SSL/TLS where available, run migrations, seed once, and terminate the application behind a secure reverse proxy. Rotate secrets and database credentials according to your security policy.

For remote MySQL connections, set `MYSQL_SSL_CA` to the trusted CA certificate path. Localhost MySQL connections can use `caching_sha2_password` without enabling public-key retrieval on non-local connections.
