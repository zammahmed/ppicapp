import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import authRoutes from './modules/auth/auth.routes.js';
import userRoutes from './modules/users/user.routes.js';
import roleRoutes from './modules/roles/role.routes.js';
import permissionRoutes from './modules/permissions/permission.routes.js';
import { errorHandler } from './middleware/errorHandler.js';
import { authenticate } from './middleware/authenticate.js';
import { requirePermission } from './middleware/authorize.js';
import { User } from './config/database.js';

export const app = express();

app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: env.corsOrigin, credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));
app.use(cookieParser());
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: 'draft-8', legacyHeaders: false }));

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Healthy', data: { status: 'ok' } });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/permissions', permissionRoutes);

app.get('/api/dashboard/stats', authenticate, requirePermission('dashboard.view'), async (req, res) => {
  const where = { deletedAt: null };
  if (req.user.role.name !== 'administrator') {
    where.department = req.user.department;
  }
  const [total, active] = await Promise.all([
    User.count({ where }),
    User.count({ where: { ...where, isActive: true } }),
  ]);
  res.json({ success: true, message: 'Dashboard statistics', data: { totalUsers: total, activeUsers: active } });
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found', errors: [] });
});
app.use(errorHandler);
