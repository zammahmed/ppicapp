import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Op } from 'sequelize';
import { sequelize, User, Role, RefreshToken } from '../../config/database.js';
import { AppError } from '../../utils/errors.js';
import { audit } from '../../utils/audit.js';
import { MANAGER_DEPARTMENT_BY_ROLE, MANAGER_STAFF_ROLE_BY_ROLE } from '../../config/permissions.js';
import { emitSocketEvent } from '../../sockets/index.js';

const roleInclude = [{ association: 'role' }];

function publicUser(user) {
  if (!user) return null;
  const plain = user.get({ plain: true });
  delete plain.passwordHash;
  return { ...plain, role: plain.role?.name || null, roleId: plain.roleId };
}

function assertTargetAccess(actor, target) {
  if (actor.role.name === 'administrator') return;
  if (target.role.name === 'administrator') throw new AppError('Administrators cannot be modified', 403);
  const department = MANAGER_DEPARTMENT_BY_ROLE[actor.role.name];
  if (department && target.department !== department) throw new AppError('Cross-department access is forbidden', 403);
  if (!department) throw new AppError('This account cannot manage users', 403);
}

export async function listUsers(actor, query) {
  const page = Number(query.page || 1);
  const limit = Number(query.limit || 20);
  const where = { deletedAt: null };
  if (query.search) {
    where[Op.or] = [
      { username: { [Op.like]: `%${query.search}%` } },
      { email: { [Op.like]: `%${query.search}%` } },
      { firstName: { [Op.like]: `%${query.search}%` } },
      { lastName: { [Op.like]: `%${query.search}%` } },
      { employeeId: { [Op.like]: `%${query.search}%` } },
    ];
  }
  if (query.department) where.department = query.department;
  if (query.roleId) where.roleId = query.roleId;
  if (query.isActive !== undefined) where.isActive = query.isActive === 'true';
  const managerDepartment = MANAGER_DEPARTMENT_BY_ROLE[actor.role.name];
  if (managerDepartment) where.department = managerDepartment;
  const orderColumn = query.sortBy === 'name' ? 'firstName' : 'createdAt';
  const orderDirection = query.sortOrder === 'asc' ? 'ASC' : 'DESC';
  const { rows, count } = await User.findAndCountAll({
    where,
    include: roleInclude,
    limit,
    offset: (page - 1) * limit,
    order: [[orderColumn, orderDirection]],
  });
  return { items: rows.map(publicUser), pagination: { page, limit, total: count, pages: Math.ceil(count / limit) } };
}

export async function getUser(actor, id) {
  const user = await User.findOne({ where: { id, deletedAt: null }, include: roleInclude });
  if (!user) throw new AppError('User not found', 404);
  assertTargetAccess(actor, user);
  return publicUser(user);
}

export async function createUser(actor, input, req) {
  const duplicate = await User.findOne({
    where: { [Op.or]: [{ username: input.username }, { email: input.email }, { employeeId: input.employeeId }] },
  });
  if (duplicate) throw new AppError('Username, email, or employee ID already exists', 409);
  const role = await Role.findByPk(input.roleId);
  if (!role) throw new AppError('Role not found', 404);
  if (actor.role.name !== 'administrator') {
    const department = MANAGER_DEPARTMENT_BY_ROLE[actor.role.name];
    const allowedStaffRole = MANAGER_STAFF_ROLE_BY_ROLE[actor.role.name];
    if (!department || input.department !== department || role.name !== allowedStaffRole) {
      throw new AppError('Role or department outside your authority', 403);
    }
  }
  const user = await User.create({
    id: crypto.randomUUID(), employeeId: input.employeeId, username: input.username, email: input.email,
    passwordHash: await bcrypt.hash(input.password, 12), firstName: input.firstName,
    lastName: input.lastName, phone: input.phone || null, department: input.department,
    position: input.position || null, roleId: input.roleId, isActive: input.isActive !== false,
    createdById: actor.id,
  });
  await audit('user.created', { actorId: actor.id, targetId: user.id, ipAddress: req.ip, userAgent: req.get('user-agent') });
  emitSocketEvent(`department:${user.department}`, 'user:updated', { userId: user.id });
  return publicUser(await User.findByPk(user.id, { include: roleInclude }));
}

export async function updateUser(actor, id, input, req) {
  const target = await User.findOne({ where: { id, deletedAt: null }, include: roleInclude });
  if (!target) throw new AppError('User not found', 404);
  assertTargetAccess(actor, target);
  const managerDepartment = MANAGER_DEPARTMENT_BY_ROLE[actor.role.name];
  if (managerDepartment && input.department && input.department !== managerDepartment) throw new AppError('Department outside your authority', 403);
  if (input.roleId) throw new AppError('Use the role assignment endpoint', 400);
  if (input.username || input.email || input.employeeId) {
    const duplicate = await User.findOne({
      where: { id: { [Op.ne]: id }, [Op.or]: [
        ...(input.username ? [{ username: input.username }] : []),
        ...(input.email ? [{ email: input.email }] : []),
        ...(input.employeeId ? [{ employeeId: input.employeeId }] : []),
      ] },
    });
    if (duplicate) throw new AppError('Username, email, or employee ID already exists', 409);
  }
  await target.update({
    ...(input.employeeId !== undefined ? { employeeId: input.employeeId } : {}),
    ...(input.username !== undefined ? { username: input.username } : {}),
    ...(input.email !== undefined ? { email: input.email } : {}),
    ...(input.firstName !== undefined ? { firstName: input.firstName } : {}),
    ...(input.lastName !== undefined ? { lastName: input.lastName } : {}),
    ...(input.phone !== undefined ? { phone: input.phone || null } : {}),
    ...(input.department !== undefined ? { department: input.department } : {}),
    ...(input.position !== undefined ? { position: input.position || null } : {}),
    updatedById: actor.id,
  });
  await audit('user.updated', { actorId: actor.id, targetId: id, details: { fields: Object.keys(input) }, ipAddress: req.ip, userAgent: req.get('user-agent') });
  emitSocketEvent(`user:${id}`, 'user:updated', { userId: id });
  return publicUser(await User.findByPk(id, { include: roleInclude }));
}

export async function deleteUser(actor, id, req) {
  const target = await User.findOne({ where: { id, deletedAt: null }, include: roleInclude });
  if (!target) throw new AppError('User not found', 404);
  if (actor.id === id) throw new AppError('You cannot delete your own account', 403);
  assertTargetAccess(actor, target);
  await sequelize.transaction(async (transaction) => {
    await target.update({ deletedAt: new Date(), updatedById: actor.id }, { transaction });
    await RefreshToken.update({ revokedAt: new Date() }, { where: { userId: id }, transaction });
  });
  await audit('user.deleted', { actorId: actor.id, targetId: id, ipAddress: req.ip, userAgent: req.get('user-agent') });
  emitSocketEvent(`user:${id}`, 'user:status-changed', { userId: id, deleted: true });
}

export async function setStatus(actor, id, isActive, req) {
  const target = await User.findOne({ where: { id, deletedAt: null }, include: roleInclude });
  if (!target) throw new AppError('User not found', 404);
  if (actor.id === id) throw new AppError('You cannot change your own status', 403);
  assertTargetAccess(actor, target);
  await sequelize.transaction(async (transaction) => {
    await target.update({ isActive, updatedById: actor.id }, { transaction });
    await RefreshToken.update({ revokedAt: new Date() }, { where: { userId: id, revokedAt: null }, transaction });
  });
  await audit(isActive ? 'user.activated' : 'user.deactivated', { actorId: actor.id, targetId: id, ipAddress: req.ip, userAgent: req.get('user-agent') });
  emitSocketEvent(`user:${id}`, 'user:status-changed', { userId: id, isActive });
  return publicUser(await User.findByPk(id, { include: roleInclude }));
}

export async function changeRole(actor, id, roleId, req) {
  const target = await User.findOne({ where: { id, deletedAt: null }, include: roleInclude });
  if (!target) throw new AppError('User not found', 404);
  if (actor.id === id) throw new AppError('You cannot change your own role', 403);
  assertTargetAccess(actor, target);
  const role = await Role.findByPk(roleId);
  if (!role) throw new AppError('Role not found', 404);
  if (actor.role.name !== 'administrator' && role.name !== MANAGER_STAFF_ROLE_BY_ROLE[actor.role.name]) {
    throw new AppError('Role outside your authority', 403);
  }
  await target.update({ roleId, updatedById: actor.id });
  await audit('user.role.changed', { actorId: actor.id, targetId: id, details: { role: role.name }, ipAddress: req.ip, userAgent: req.get('user-agent') });
  emitSocketEvent(`user:${id}`, 'user:role-changed', { userId: id, role: role.name });
  return publicUser(await User.findByPk(id, { include: roleInclude }));
}

export async function resetPassword(actor, id, password, req) {
  const target = await User.findOne({ where: { id, deletedAt: null }, include: roleInclude });
  if (!target) throw new AppError('User not found', 404);
  assertTargetAccess(actor, target);
  await sequelize.transaction(async (transaction) => {
    await target.update({ passwordHash: await bcrypt.hash(password, 12), updatedById: actor.id }, { transaction });
    await RefreshToken.update({ revokedAt: new Date() }, { where: { userId: id }, transaction });
  });
  await audit('user.password.reset', { actorId: actor.id, targetId: id, ipAddress: req.ip, userAgent: req.get('user-agent') });
}
