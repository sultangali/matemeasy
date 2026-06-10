import { Router } from 'express';
import mongoose from 'mongoose';

const router = Router();

const MONGO_STATES = ['disconnected', 'connected', 'connecting', 'disconnecting'];

/**
 * GET /api/health
 * Liveness + dependency status. Returns 200 when the process is up; the body
 * reports whether MongoDB is reachable.
 */
router.get('/', (req, res) => {
  const dbState = MONGO_STATES[mongoose.connection.readyState] ?? 'unknown';

  res.json({
    status: 'ok',
    service: 'matemeasy-api',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    db: dbState,
  });
});

export default router;
