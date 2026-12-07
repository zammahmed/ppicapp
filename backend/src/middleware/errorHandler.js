import { env } from '../config/env.js';

export function errorHandler(error, req, res, next) {
  const statusCode = error.statusCode || 500;
  if (statusCode >= 500) console.error(error);
  res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? 'Internal server error' : error.message,
    errors: statusCode === 500 ? [] : error.errors || [],
  });
}
