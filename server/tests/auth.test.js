import request from 'supertest';
import jwt from 'jsonwebtoken';
import { app, connectTestDB, clearTestDB, closeTestDB, registerUser } from './helpers.js';
import { User } from '../src/models/User.js';

beforeAll(connectTestDB);
beforeEach(clearTestDB);
afterAll(closeTestDB);

describe('POST /api/auth/register', () => {
  it('creates a user, hashes the password and returns a token', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Asmi', email: 'Asmi@Example.com', password: 'secret123' });

    expect(res.status).toBe(201);
    expect(res.body.data.token).toEqual(expect.any(String));
    expect(res.body.data.user.email).toBe('asmi@example.com');
    expect(res.body.data.user.password).toBeUndefined(); // never sent back

    const saved = await User.findOne({ email: 'asmi@example.com' }).select('+password');
    expect(saved.password).not.toBe('secret123'); // stored hashed
  });

  it('rejects invalid input with field-level errors', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: '', email: 'not-an-email', password: '123' });

    expect(res.status).toBe(400);
    const fields = res.body.details.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['name', 'email', 'password']));
  });

  it('returns 400 (not 500) when no body is sent', async () => {
    const res = await request(app).post('/api/auth/register');
    expect(res.status).toBe(400);
  });

  it('rejects a duplicate email with 409', async () => {
    await registerUser();
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Other', email: 'ASMI@example.com', password: 'secret123' });
    expect(res.status).toBe(409);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(() => registerUser());

  it('logs in with correct credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'asmi@example.com', password: 'secret123' });
    expect(res.status).toBe(200);
    expect(res.body.data.token).toEqual(expect.any(String));
  });

  it('rejects a wrong password with 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'asmi@example.com', password: 'wrongpass' });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid email or password');
  });

  it('gives the same 401 message for an unknown email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'secret123' });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid email or password');
  });
});

describe('GET /api/auth/me', () => {
  it('returns the logged-in user with a valid token', async () => {
    const token = await registerUser();
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.user.name).toBe('Asmi');
  });

  it('rejects missing and invalid tokens with 401', async () => {
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
    const bad = await request(app).get('/api/auth/me').set('Authorization', 'Bearer abc.def.ghi');
    expect(bad.status).toBe(401);
  });

  
  it('rejects an expired token with 401', async () => {
    const token = await registerUser();
    // Use the REAL user's id, so the only thing wrong with the token is that it expired
    const { id } = jwt.decode(token);
    const expired = jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '-10s' });

    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${expired}`);
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid or expired token, please log in again');
  });
});
