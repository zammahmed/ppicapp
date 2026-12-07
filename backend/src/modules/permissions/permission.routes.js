import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { requirePermission } from '../../middleware/authorize.js';
import { Permission } from '../../config/database.js';

const router = Router();
router.use(authenticate);

router.get('/', requirePermission('roles.assign-permissions'), async (req, res) => {
  const permissions = await Permission.findAll({ order: [['name', 'ASC']] });
  res.json({ success: true, message: 'Permissions', data: permissions });
});

export default router;
