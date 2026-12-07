import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { requirePermission } from '../../middleware/authorize.js';
import { csrfProtection } from '../../middleware/csrf.js';
import { validate } from '../../middleware/validate.js';
import * as validation from './user.validation.js';
import * as controller from './user.controller.js';

const router = Router();
router.use(authenticate);

router.get('/', requirePermission('users.view'), validation.listValidation, validate, controller.listUsers);
router.get('/:id', requirePermission('users.view-details'), validation.idValidation, validate, controller.getUser);
router.post('/', csrfProtection, requirePermission('users.create'), validation.createValidation, validate, controller.createUser);
router.put('/:id', csrfProtection, requirePermission('users.update'), validation.updateValidation, validate, controller.updateUser);
router.delete('/:id', csrfProtection, requirePermission('users.delete'), validation.idValidation, validate, controller.deleteUser);
router.patch('/:id/status', csrfProtection, requirePermission('users.activate'), validation.statusValidation, validate, controller.setStatus);
router.patch('/:id/role', csrfProtection, requirePermission('users.change-role'), validation.roleValidation, validate, controller.changeRole);
router.post('/:id/reset-password', csrfProtection, requirePermission('users.reset-password'), validation.resetPasswordValidation, validate, controller.resetPassword);

export default router;
