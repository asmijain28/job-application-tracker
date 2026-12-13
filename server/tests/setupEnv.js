import dotenv from 'dotenv';

dotenv.config({ quiet: true }); // read MONGO_URI_TEST from .env if it is set there

// Runs before each test file: test-only settings, separate from your real .env.
// MONGO_URI_TEST is either your own test database or the in-memory one
// started in globalSetup.js.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
