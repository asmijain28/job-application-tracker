import express from 'express';
import cors from 'cors';
import { config } from './config/env.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

/**
 * Builds the Express app. Kept separate from server.js (which listens on a
 * port and connects to the DB) so tests can import the app directly.
 */
export function createApp() {
  const app = express();

  app.use(cors({ origin: config.clientUrl }));
  app.use(express.json({ limit: '10kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ success: true, message: 'API is running' });
  });

  // Feature routes (auth, applications) are added in the next step.

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
