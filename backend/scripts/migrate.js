import 'dotenv/config';
import mysql from 'mysql2/promise';
import fs from 'node:fs/promises';
import path from 'node:path';

const database = process.env.MYSQL_DATABASE;
const connection = await mysql.createConnection({
  host: process.env.MYSQL_HOST || 'localhost',
  port: Number(process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD || '',
  multipleStatements: true,
});
await connection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
await connection.query(`USE \`${database}\``);
const sql = await fs.readFile(path.resolve('migrations', '001_init.sql'), 'utf8');
await connection.query(sql);
await connection.end();
console.log('MySQL migration completed');
