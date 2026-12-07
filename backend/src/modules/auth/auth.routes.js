import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authenticate } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import { csrfProtection } from '../../middleware/csrf.js';
import { requirePermission } from '../../middleware/authorize.js';
import { loginValidation, changePasswordValidation, profileValidation } from './auth.validation.js';
import * as controller from './auth.controller.js';

const router = Router();
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: 'draft-8', legacyHeaders: false });

router.post('/login', loginLimiter, loginValidation, validate, controller.login);
router.post('/logout', authenticate, csrfProtection, controller.logout);
router.get('/me', authenticate, controller.me);
router.post('/refresh', csrfProtection, controller.refresh);
router.post('/change-password', authenticate, csrfProtection, changePasswordValidation, validate, controller.changePassword);
router.put('/profile', authenticate, requirePermission('profile.update'), csrfProtection, profileValidation, validate, controller.updateProfile);

export default router;
