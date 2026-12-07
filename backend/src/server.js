import http from 'node:http';
import { app } from './app.js';
import { env } from './config/env.js';
import { createSocketServer } from './sockets/index.js';
import { sequelize } from './config/database.js';

const server = http.createServer(app);
createSocketServer(server);

server.listen(env.port, () => {
  console.log(`API listening on port ${env.port}`);
});

async function shutdown() {
  await sequelize.close();
  server.close(() => process.exit(0));
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
