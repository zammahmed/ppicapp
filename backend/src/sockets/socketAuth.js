import jwt from 'jsonwebtoken';
import { parse } from 'cookie';
import { env } from '../config/env.js';
import { User } from '../config/database.js';

export async function socketAuthenticate(socket, next) {
  try {
    const cookies = parse(socket.handshake.headers.cookie || '');
    const token = cookies[env.cookieName];
    if (!token) return next(new Error('Unauthenticated'));
    const payload = jwt.verify(token, env.accessSecret);
    const user = await User.findOne({
      where: { id: payload.sub, isActive: true, deletedAt: null },
      include: [{ association: 'role' }],
    });
    if (!user) return next(new Error('Unauthenticated'));
    socket.data.user = { id: user.id, department: user.department, role: user.role.name };
    next();
  } catch {
    next(new Error('Unauthenticated'));
  }
}
