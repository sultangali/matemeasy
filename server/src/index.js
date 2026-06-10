import { createServer } from 'node:http';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { connectDb, disconnectDb } from './config/db.js';
import { initSockets } from './sockets/index.js';

async function bootstrap() {
  const app = createApp();

  // The API stays up even if Mongo is unavailable at boot — /api/health will
  // report db: 'disconnected' and Mongoose will keep retrying in the background.
  try {
    await connectDb();
  } catch (err) {
    logger.error({ err }, '⚠️  Could not connect to MongoDB at startup — continuing without it');
  }

  const server = createServer(app);
  initSockets(server);
  server.listen(env.PORT, () => {
    logger.info(`🚀 MatemEasy API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
    logger.info('⚡ Socket.io ready (Math Battle)');
  });

  const shutdown = async (signal) => {
    logger.info(`${signal} received — shutting down gracefully`);
    server.close(async () => {
      await disconnectDb();
      process.exit(0);
    });
    // Force-exit if cleanup hangs.
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

bootstrap();
