import dotenv from 'dotenv';

dotenv.config({ quiet: true }); // read MONGO_URI_TEST from .env if it is set there

// Runs before each test file: test-only settings, separate from your real .env.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
// Use a SEPARATE database for tests - it is wiped before every test.
process.env.MONGO_URI_TEST =
  process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/job-tracker-test';
