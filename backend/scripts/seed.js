import 'dotenv/config';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Op } from 'sequelize';
import { sequelize, Role, Permission, RolePermission, User } from '../src/config/database.js';
import { PERMISSIONS, ROLE_PERMISSIONS } from '../src/config/permissions.js';

await sequelize.authenticate();
for (const name of PERMISSIONS) {
  await Permission.findOrCreate({ where: { name }, defaults: { id: crypto.randomUUID(), name } });
}
for (const name of Object.keys(ROLE_PERMISSIONS)) {
  await Role.findOrCreate({ where: { name }, defaults: { id: crypto.randomUUID(), name, description: `${name} role` } });
}
for (const [roleName, permissionNames] of Object.entries(ROLE_PERMISSIONS)) {
  const role = await Role.findOne({ where: { name: roleName } });
  await role.setPermissions([]);
  const permissions = await Permission.findAll({ where: { name: permissionNames } });
  await role.setPermissions(permissions);
}

const administrator = await Role.findOne({ where: { name: 'administrator' } });
const adminEmail = process.env.ADMIN_EMAIL;
const adminUsername = process.env.ADMIN_USERNAME;
if (adminEmail && adminUsername && process.env.ADMIN_PASSWORD) {
  const existing = await User.findOne({ where: { [Op.or]: [{ email: adminEmail }, { username: adminUsername }] } });
  if (!existing) {
    await User.create({
      id: crypto.randomUUID(),
      employeeId: process.env.ADMIN_EMPLOYEE_ID || 'ADM-001',
      username: adminUsername,
      email: adminEmail,
      passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12),
      firstName: process.env.ADMIN_FIRST_NAME || 'System',
      lastName: process.env.ADMIN_LAST_NAME || 'Administrator',
      department: 'PPIC',
      position: 'System Administrator',
      roleId: administrator.id,
    });
  }
}
await sequelize.close();
console.log('MySQL seed completed');
