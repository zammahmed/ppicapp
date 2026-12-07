import crypto from 'node:crypto';
import { Router } from 'express';
import { Op } from 'sequelize';
import { authenticate } from '../../middleware/authenticate.js';
import { requirePermission } from '../../middleware/authorize.js';
import { csrfProtection } from '../../middleware/csrf.js';
import { Role, Permission, RolePermission, sequelize } from '../../config/database.js';
import { MANAGER_STAFF_ROLE_BY_ROLE } from '../../config/permissions.js';

const router = Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  const managerRole = MANAGER_STAFF_ROLE_BY_ROLE[req.user.role.name];
  const where = managerRole ? { name: managerRole } : {};
  const roles = await Role.findAll({
    where,
    include: [{ association: 'permissions', through: { attributes: [] } }, { association: 'users', attributes: ['id'] }],
    order: [['name', 'ASC']],
  });
  res.json({
    success: true,
    message: 'Roles',
    data: roles.map((role) => ({
      id: role.id,
      name: role.name,
      description: role.description,
      userCount: role.users?.length || 0,
      permissions: role.permissions?.map((permission) => permission.name) || [],
    })),
  });
});

router.put('/:id/permissions', csrfProtection, requirePermission('roles.assign-permissions'), async (req, res, next) => {
  try {
    if (!Array.isArray(req.body.permissionIds) || req.body.permissionIds.length > 100) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors: [{ field: 'permissionIds', message: 'permissionIds must be an array' }] });
    }
    const role = await Role.findByPk(req.params.id);
    if (!role) return res.status(404).json({ success: false, message: 'Role not found', errors: [] });
    const validPermissions = await Permission.findAll({ where: { id: { [Op.in]: req.body.permissionIds } } });
    await sequelize.transaction(async (transaction) => {
      await RolePermission.destroy({ where: { roleId: role.id }, transaction });
      await RolePermission.bulkCreate(validPermissions.map((permission) => ({
        roleId: role.id,
        permissionId: permission.id,
      })), { transaction });
    });
    res.json({ success: true, message: 'Permissions updated', data: {} });
  } catch (error) { next(error); }
});

export default router;
