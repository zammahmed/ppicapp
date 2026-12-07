import 'dotenv/config';
import fs from 'node:fs';

const required = [
  'MYSQL_DATABASE',
  'MYSQL_USER',
  'JWT_ACCESS_SECRET',
  'JWT_REFRESH_SECRET',
];

for (const key of required) {
  if (!process.env[key]) throw new Error(`Missing required environment variable: ${key}`);
}

const mysqlHost = process.env.MYSQL_HOST || 'localhost';
const mysqlSslCaPath = process.env.MYSQL_SSL_CA;
const isLoopbackHost = ['localhost', '127.0.0.1', '::1'].includes(mysqlHost);
if (!isLoopbackHost && !mysqlSslCaPath) {
  throw new Error('MYSQL_SSL_CA is required when connecting to a non-local MySQL server');
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 4000),
  mysqlHost,
  mysqlPort: Number(process.env.MYSQL_PORT || 3306),
  mysqlDatabase: process.env.MYSQL_DATABASE,
  mysqlUser: process.env.MYSQL_USER,
  mysqlPassword: process.env.MYSQL_PASSWORD || '',
  mysqlSslCa: mysqlSslCaPath ? fs.readFileSync(mysqlSslCaPath, 'utf8') : null,
  mysqlAllowPublicKeyRetrieval: isLoopbackHost && !mysqlSslCaPath,
  accessSecret: process.env.JWT_ACCESS_SECRET,
  refreshSecret: process.env.JWT_REFRESH_SECRET,
  accessExpires: process.env.JWT_ACCESS_EXPIRES || '15m',
  refreshExpires: process.env.JWT_REFRESH_EXPIRES || '7d',
  cookieName: process.env.COOKIE_NAME || 'ppic_access',
  refreshCookieName: process.env.REFRESH_COOKIE_NAME || 'ppic_refresh',
  csrfCookieName: process.env.CSRF_COOKIE_NAME || 'ppic_csrf',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
};
