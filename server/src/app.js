import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import pinoHttp from 'pino-http';

import { corsOrigins } from './config/env.js';
import { logger } from './config/logger.js';
import { apiLimiter } from './middleware/rateLimit.js';
import healthRouter from './routes/health.js';
import authRouter from './routes/auth.js';
import contentRouter from './routes/content.js';
import uploadRouter from './routes/upload.js';
import testsRouter, { attemptsRouter } from './routes/tests.js';
import hintsRouter from './routes/hints.js';
import statsRouter from './routes/stats.js';
import gamificationRouter from './routes/gamification.js';
import battlesRouter from './routes/battles.js';
import docsRouter from './routes/docs.js';

/**
 * Builds the Express application. Kept separate from the HTTP server bootstrap
 * (index.js) so tests can import the app without opening a port.
 */
export function createApp() {
  const app = express();

  // CSP is disabled here: this process serves JSON + the Redoc docs page
  // (CDN script). The SPA is served by nginx in production with its own CSP.
  app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: corsOrigins, credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(pinoHttp({ logger }));

  // Routes
  app.use('/api/health', healthRouter);
  app.use('/api/auth', apiLimiter, authRouter);
  app.use('/api/content', apiLimiter, contentRouter);
  app.use('/api/upload', apiLimiter, uploadRouter);
  app.use('/api/tests', apiLimiter, testsRouter);
  app.use('/api/attempts', apiLimiter, attemptsRouter);
  app.use('/api/hints', apiLimiter, hintsRouter);
  app.use('/api/stats', apiLimiter, statsRouter);
  app.use('/api/gamification', apiLimiter, gamificationRouter);
  app.use('/api/battles', apiLimiter, battlesRouter);
  app.use('/api/docs', docsRouter);

  // Serve uploaded images.
  app.use('/uploads', express.static('uploads'));

  // 404 — Express 5 no longer accepts '*' as a path; use a middleware fallback.
  app.use((req, res) => {
    res.status(404).json({ error: 'Not Found', path: req.originalUrl });
  });

  // Centralized error handler.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const status = err.status ?? 500;
    if (status >= 500) req.log?.error({ err }, 'Unhandled error');
    res.status(status).json({
      error: status === 500 ? 'Internal Server Error' : err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  });

  return app;
}
