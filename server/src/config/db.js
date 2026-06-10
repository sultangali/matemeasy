import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from './logger.js';

mongoose.set('strictQuery', true);

/**
 * Connect to MongoDB. Resolves once connected; rejects on failure so the
 * caller can decide whether the process should keep running.
 */
export async function connectDb() {
  mongoose.connection.on('connected', () => logger.info('✅ MongoDB connected'));
  mongoose.connection.on('error', (err) => logger.error({ err }, 'MongoDB connection error'));
  mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'));

  await mongoose.connect(env.MONGO_URI);
  return mongoose.connection;
}

export async function disconnectDb() {
  await mongoose.disconnect();
}

export { mongoose };
