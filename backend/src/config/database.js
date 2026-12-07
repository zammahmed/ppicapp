import { Sequelize, DataTypes, Op } from 'sequelize';
import { env } from './env.js';

const dialectOptions = {};
if (env.mysqlSslCa) {
  dialectOptions.ssl = { ca: env.mysqlSslCa, rejectUnauthorized: true };
} else if (env.mysqlAllowPublicKeyRetrieval) {
  dialectOptions.allowPublicKeyRetrieval = true;
}

export const sequelize = new Sequelize(env.mysqlDatabase, env.mysqlUser, env.mysqlPassword, {
  host: env.mysqlHost,
  port: env.mysqlPort,
  dialect: 'mysql',
  logging: env.nodeEnv === 'development' ? false : false,
  timezone: '+07:00',
  dialectOptions,
  pool: { max: 20, min: 0, idle: 10000, acquire: 30000 },
  define: { underscored: true, timestamps: true, paranoid: false },
});

export const Role = sequelize.define('role', {
  id: { type: DataTypes.STRING(36), primaryKey: true },
  name: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  description: { type: DataTypes.STRING(255), allowNull: true },
});

export const Permission = sequelize.define('permission', {
  id: { type: DataTypes.STRING(36), primaryKey: true },
  name: { type: DataTypes.STRING(150), allowNull: false, unique: true },
  description: { type: DataTypes.STRING(255), allowNull: true },
});

export const RolePermission = sequelize.define('role_permission', {
  roleId: { type: DataTypes.STRING(36), primaryKey: true, field: 'role_id' },
  permissionId: { type: DataTypes.STRING(36), primaryKey: true, field: 'permission_id' },
}, { timestamps: false });

export const User = sequelize.define('user', {
  id: { type: DataTypes.STRING(36), primaryKey: true },
  employeeId: { type: DataTypes.STRING(50), allowNull: false, unique: true, field: 'employee_id' },
  username: { type: DataTypes.STRING(50), allowNull: false, unique: true },
  email: { type: DataTypes.STRING(255), allowNull: false, unique: true },
  passwordHash: { type: DataTypes.STRING(255), allowNull: false, field: 'password_hash' },
  firstName: { type: DataTypes.STRING(100), allowNull: false, field: 'first_name' },
  lastName: { type: DataTypes.STRING(100), allowNull: false, field: 'last_name' },
  phone: { type: DataTypes.STRING(30), allowNull: true },
  department: { type: DataTypes.ENUM('PPIC', 'SALES', 'ENGINEERING', 'LOGISTIC', 'PRODUCTION'), allowNull: false },
  position: { type: DataTypes.STRING(100), allowNull: true },
  roleId: { type: DataTypes.STRING(36), allowNull: false, field: 'role_id' },
  isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
  lastLogin: { type: DataTypes.DATE, allowNull: true, field: 'last_login' },
  deletedAt: { type: DataTypes.DATE, allowNull: true, field: 'deleted_at' },
  createdById: { type: DataTypes.STRING(36), allowNull: true, field: 'created_by_id' },
  updatedById: { type: DataTypes.STRING(36), allowNull: true, field: 'updated_by_id' },
});

export const RefreshToken = sequelize.define('refresh_token', {
  id: { type: DataTypes.STRING(36), primaryKey: true },
  tokenHash: { type: DataTypes.STRING(64), allowNull: false, unique: true, field: 'token_hash' },
  userId: { type: DataTypes.STRING(36), allowNull: false, field: 'user_id' },
  expiresAt: { type: DataTypes.DATE, allowNull: false, field: 'expires_at' },
  revokedAt: { type: DataTypes.DATE, allowNull: true, field: 'revoked_at' },
});

export const AuditLog = sequelize.define('audit_log', {
  id: { type: DataTypes.STRING(36), primaryKey: true },
  action: { type: DataTypes.STRING(100), allowNull: false },
  actorId: { type: DataTypes.STRING(36), allowNull: true, field: 'actor_id' },
  targetId: { type: DataTypes.STRING(36), allowNull: true, field: 'target_id' },
  details: { type: DataTypes.JSON, allowNull: true },
  ipAddress: { type: DataTypes.STRING(45), allowNull: true, field: 'ip_address' },
  userAgent: { type: DataTypes.STRING(500), allowNull: true, field: 'user_agent' },
});

Role.belongsToMany(Permission, { through: RolePermission, foreignKey: 'roleId', otherKey: 'permissionId', as: 'permissions' });
Permission.belongsToMany(Role, { through: RolePermission, foreignKey: 'permissionId', otherKey: 'roleId', as: 'roles' });
User.belongsTo(Role, { foreignKey: 'roleId', as: 'role' });
Role.hasMany(User, { foreignKey: 'roleId', as: 'users' });
User.hasMany(RefreshToken, { foreignKey: 'userId', as: 'refreshTokens' });
RefreshToken.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(AuditLog, { foreignKey: 'actorId', as: 'auditLogs' });
AuditLog.belongsTo(User, { foreignKey: 'actorId', as: 'actor' });

export { Op };
