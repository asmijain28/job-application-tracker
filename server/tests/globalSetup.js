import dotenv from 'dotenv';
import { MongoMemoryServer } from 'mongodb-memory-server';

/**
 * Runs once before all test files.
 * If MONGO_URI_TEST is not set, start a throwaway in-memory MongoDB so the
 * tests work with no database setup (and in CI). Set MONGO_URI_TEST to use
 * a real database instead - it will be wiped on every run.
 */
export default async function globalSetup() {
  dotenv.config({ quiet: true }); // a MONGO_URI_TEST in .env still wins
  if (process.env.MONGO_URI_TEST) return;

  const mongod = await MongoMemoryServer.create();
  globalThis.__MONGOD__ = mongod;
  process.env.MONGO_URI_TEST = mongod.getUri('job-tracker-test');
}
