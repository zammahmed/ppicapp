import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Op } from 'sequelize';
import { sequelize, User, RefreshToken } from '../../config/database.js';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/errors.js';
import { audit } from '../../utils/audit.js';

const includeRole = [{
  association: 'role',
  include: [{ association: 'permissions' }],
}];

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function login(identifier, password, req) {
  const user = await User.findOne({
    where: { [Op.or]: [{ username: identifier }, { email: identifier }], deletedAt: null },
    include: includeRole,
  });
  if (!user || !user.isActive || !(await bcrypt.compare(password, user.passwordHash))) {
    await audit('auth.login.failed', { details: { identifier }, ipAddress: req.ip, userAgent: req.get('user-agent') });
    throw new AppError('Invalid username or password', 401);
  }
  const accessToken = jwt.sign({ sub: user.id }, env.accessSecret, { expiresIn: env.accessExpires });
  const refreshToken = jwt.sign({ sub: user.id, type: 'refresh' }, env.refreshSecret, { expiresIn: env.refreshExpires });
  await sequelize.transaction(async (transaction) => {
    await RefreshToken.create({
      id: crypto.randomUUID(), tokenHash: hashToken(refreshToken), userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    }, { transaction });
    await user.update({ lastLogin: new Date() }, { transaction });
  });
  await audit('auth.login.success', { actorId: user.id, targetId: user.id, ipAddress: req.ip, userAgent: req.get('user-agent') });
  return { accessToken, refreshToken, user: sanitizeUser(user) };
}

export function sanitizeUser(user) {
  const role = user.role;
  return {
    id: user.id,
    employeeId: user.employeeId,
    username: user.username,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    department: user.department,
    position: user.position,
    isActive: user.isActive,
    role: role?.name,
    permissions: role?.permissions?.map((item) => item.name) || [],
  };
}

export async function refresh(refreshToken) {
  const payload = jwt.verify(refreshToken, env.refreshSecret);
  if (payload.type !== 'refresh') throw new AppError('Unauthenticated', 401);
  const stored = await RefreshToken.findOne({
    where: { tokenHash: hashToken(refreshToken), userId: payload.sub, revokedAt: null, expiresAt: { [Op.gt]: new Date() } },
  });
  if (!stored) throw new AppError('Unauthenticated', 401);
  const user = await User.findOne({ where: { id: payload.sub, isActive: true, deletedAt: null }, include: includeRole });
  if (!user) throw new AppError('Unauthenticated', 401);
  const accessToken = jwt.sign({ sub: user.id }, env.accessSecret, { expiresIn: env.accessExpires });
  return { accessToken, refreshToken, user: sanitizeUser(user) };
}

export async function logout(userId, refreshToken, req) {
  if (refreshToken) {
    await RefreshToken.update({ revokedAt: new Date() }, { where: { tokenHash: hashToken(refreshToken), userId } });
  }
  await audit('auth.logout', { actorId: userId, targetId: userId, ipAddress: req.ip, userAgent: req.get('user-agent') });
}

export async function changePassword(userId, currentPassword, newPassword) {
  const user = await User.findByPk(userId);
  if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw new AppError('Current password is incorrect', 400);
  }
  await sequelize.transaction(async (transaction) => {
    await user.update({ passwordHash: await bcrypt.hash(newPassword, 12) }, { transaction });
    await RefreshToken.update({ revokedAt: new Date() }, { where: { userId }, transaction });
  });
  await audit('auth.password.changed', { actorId: userId, targetId: userId });
}

export async function updateProfile(userId, input) {
  const user = await User.findByPk(userId, { include: includeRole });
  await user.update({ firstName: input.firstName, lastName: input.lastName, phone: input.phone || null });
  await audit('profile.updated', { actorId: userId, targetId: userId });
  return sanitizeUser(user);
}
