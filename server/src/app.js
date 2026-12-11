import express from 'express';
import cors from 'cors';
import { config } from './config/env.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';

/**
 * Builds the Express app. Kept separate from server.js (which listens on a
 * port and connects to the DB) so tests can import the app directly.
 *
 * Note: Express 5 automatically passes errors thrown in async handlers to
 * the error handler, so controllers can simply `throw new ApiError(...)`.
 */
export function createApp() {
  const app = express();

  app.use(cors({ origin: config.clientUrl }));
  app.use(express.json({ limit: '10kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ success: true, message: 'API is running' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/applications', applicationRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
