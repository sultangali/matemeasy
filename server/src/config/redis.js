import Redis from 'ioredis';
import { env } from './env.js';
import { logger } from './logger.js';

/**
 * Optional Redis. Only connects when REDIS_URL is set; otherwise callers fall
 * back to MongoDB. Connection errors are logged but never crash the app.
 */
export let redis = null;

if (env.REDIS_URL) {
  redis = new Redis(env.REDIS_URL, { lazyConnect: false, maxRetriesPerRequest: 2 });
  redis.on('connect', () => logger.info('✅ Redis connected'));
  redis.on('error', (err) => logger.warn({ err: err.message }, 'Redis error (falling back to Mongo)'));
}

export const hasRedis = () => redis !== null && redis.status === 'ready';
