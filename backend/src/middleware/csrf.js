import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';

export function csrfProtection(req, res, next) {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return next();
  const cookieToken = req.cookies?.[env.csrfCookieName];
  const headerToken = req.get('X-CSRF-Token');
  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    throw new AppError('Invalid CSRF token', 403);
  }
  next();
}
