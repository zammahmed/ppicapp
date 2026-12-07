import { body, param, query } from 'express-validator';

export const idValidation = [param('id').isString().notEmpty()];

export const createValidation = [
  body('employeeId').trim().notEmpty().withMessage('Employee ID is required').isLength({ max: 50 }).withMessage('Employee ID must be 50 characters or fewer'),
  body('username').trim().isLength({ min: 3, max: 50 }).withMessage('Username must be between 3 and 50 characters').matches(/^[a-zA-Z0-9._-]+$/).withMessage('Username can contain only letters, numbers, periods, underscores, and hyphens'),
  body('email').trim().isEmail().withMessage('Enter a valid email address').normalizeEmail(),
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('phone').optional({ checkFalsy: true }).isLength({ max: 30 }).withMessage('Phone number must be 30 characters or fewer'),
  body('department').isIn(['PPIC', 'SALES', 'ENGINEERING', 'LOGISTIC', 'PRODUCTION']).withMessage('Select a valid department'),
  body('position').optional({ checkFalsy: true }).isLength({ max: 100 }).withMessage('Position must be 100 characters or fewer'),
  body('roleId').isString().withMessage('Select a valid role').notEmpty().withMessage('Select a role'),
  body('password')
    .isLength({ min: 12 }).withMessage('Password must be at least 12 characters')
    .matches(/[A-Z]/).withMessage('Password must include an uppercase letter')
    .matches(/[a-z]/).withMessage('Password must include a lowercase letter')
    .matches(/[0-9]/).withMessage('Password must include a number')
    .matches(/[^A-Za-z0-9]/).withMessage('Password must include a symbol'),
];

export const updateValidation = [
  param('id').isString().notEmpty().withMessage('User ID is required'),
  body('employeeId').optional().trim().isLength({ max: 50 }).withMessage('Employee ID must be 50 characters or fewer'),
  body('username').optional().trim().isLength({ min: 3, max: 50 }).withMessage('Username must be between 3 and 50 characters'),
  body('email').optional().trim().isEmail().withMessage('Enter a valid email address'),
  body('firstName').optional().trim().notEmpty().withMessage('First name cannot be empty'),
  body('lastName').optional().trim().notEmpty().withMessage('Last name cannot be empty'),
  body('phone').optional({ checkFalsy: true }).isLength({ max: 30 }).withMessage('Phone number must be 30 characters or fewer'),
  body('department').optional().isIn(['PPIC', 'SALES', 'ENGINEERING', 'LOGISTIC', 'PRODUCTION']).withMessage('Select a valid department'),
  body('position').optional({ checkFalsy: true }).isLength({ max: 100 }).withMessage('Position must be 100 characters or fewer'),
];

export const statusValidation = [param('id').isString().notEmpty(), body('isActive').isBoolean()];
export const roleValidation = [param('id').isString().notEmpty(), body('roleId').isString().notEmpty()];
export const resetPasswordValidation = [
  param('id').isString().notEmpty(),
  body('password')
    .isLength({ min: 12 }).withMessage('Password must be at least 12 characters')
    .matches(/[A-Z]/).withMessage('Password must include an uppercase letter')
    .matches(/[a-z]/).withMessage('Password must include a lowercase letter')
    .matches(/[0-9]/).withMessage('Password must include a number')
    .matches(/[^A-Za-z0-9]/).withMessage('Password must include a symbol'),
];

export const listValidation = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('department').optional().isIn(['PPIC', 'SALES', 'ENGINEERING', 'LOGISTIC', 'PRODUCTION']),
  query('isActive').optional().isBoolean(),
];
