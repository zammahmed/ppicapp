import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../config/database.js';
import { AppError } from '../utils/errors.js';

export async function authenticate(req, res, next) {
  try {
    const token = req.cookies?.[env.cookieName];
    if (!token) throw new AppError('Unauthenticated', 401);
    const payload = jwt.verify(token, env.accessSecret);
    const user = await User.findOne({
      where: { id: payload.sub, isActive: true, deletedAt: null },
      include: [{ association: 'role', include: [{ association: 'permissions' }] }],
    });
    if (!user) throw new AppError('Unauthenticated', 401);
    req.user = {
      id: user.id,
      employeeId: user.employeeId,
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      department: user.department,
      role: user.role,
      permissions: user.role.permissions.map((item) => item.name),
    };
    next();
  } catch (error) {
    next(error instanceof AppError ? error : new AppError('Unauthenticated', 401));
  }
}
