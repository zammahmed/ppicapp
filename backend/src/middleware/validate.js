import { validationResult } from 'express-validator';
import { AppError } from '../utils/errors.js';

export function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  throw new AppError('Validation failed', 400, result.array().map((error) => ({
    field: error.path || error.param,
    message: error.msg,
  })));
}
