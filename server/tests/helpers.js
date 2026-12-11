import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';

export const app = createApp();

export async function connectTestDB() {
  await mongoose.connect(process.env.MONGO_URI_TEST);
}

export async function clearTestDB() {
  const collections = await mongoose.connection.db.collections();
  await Promise.all(collections.map((c) => c.deleteMany({})));
}

export async function closeTestDB() {
  await mongoose.connection.close();
}

/** Registers a user and returns its auth token. */
export async function registerUser(overrides = {}) {
  const user = { name: 'Asmi', email: 'asmi@example.com', password: 'secret123', ...overrides };
  const res = await request(app).post('/api/auth/register').send(user);
  return res.body.data.token;
}
