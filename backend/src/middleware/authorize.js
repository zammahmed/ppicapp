import { AppError } from '../utils/errors.js';
import { MANAGER_DEPARTMENT_BY_ROLE } from '../config/permissions.js';

export function requirePermission(permission) {
  return (req, res, next) => {
    if (!req.user?.permissions?.includes(permission)) {
      throw new AppError('You do not have permission to perform this action', 403);
    }
    next();
  };
}

export function requireDepartmentAccess(targetDepartment) {
  return (req, res, next) => {
    const managerDepartment = MANAGER_DEPARTMENT_BY_ROLE[req.user.role.name];
    if (managerDepartment && managerDepartment !== targetDepartment) {
      throw new AppError('Cross-department access is forbidden', 403);
    }
    next();
  };
}
