import crypto from 'node:crypto';
import { AuditLog } from '../config/database.js';

export async function audit(action, options = {}) {
  await AuditLog.create({
    id: crypto.randomUUID(),
    action,
    actorId: options.actorId || null,
    targetId: options.targetId || null,
    details: options.details || undefined,
    ipAddress: options.ipAddress || null,
    userAgent: options.userAgent || null,
  });
}
