import request from 'supertest';
import { app, connectTestDB, clearTestDB, closeTestDB, registerUser } from './helpers.js';

beforeAll(connectTestDB);
afterAll(closeTestDB);

let token;
const auth = () => ({ Authorization: `Bearer ${token}` });

beforeEach(async () => {
  await clearTestDB();
  token = await registerUser();
});

async function createApp(data = {}) {
  const res = await request(app)
    .post('/api/applications')
    .set(auth())
    .send({ company: 'Frigga Cloud', role: 'Software Developer Intern', ...data });
  return res.body.data;
}

describe('Applications API', () => {
  it('requires authentication', async () => {
    const res = await request(app).get('/api/applications');
    expect(res.status).toBe(401);
  });

  it('creates an application with default status "Applied"', async () => {
    const res = await request(app)
      .post('/api/applications')
      .set(auth())
      .send({ company: '  Frigga Cloud  ', role: 'Intern' });

    expect(res.status).toBe(201);
    expect(res.body.data.company).toBe('Frigga Cloud'); // trimmed
    expect(res.body.data.status).toBe('Applied');
  });

  it('rejects missing company/role and an invalid status', async () => {
    const res = await request(app)
      .post('/api/applications')
      .set(auth())
      .send({ status: 'Maybe' });

    expect(res.status).toBe(400);
    const fields = res.body.details.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['company', 'role', 'status']));
  });

  it('ignores an attempt to set the owner (user) field', async () => {
    const res = await request(app)
      .post('/api/applications')
      .set(auth())
      .send({ company: 'A', role: 'B', user: '507f1f77bcf86cd799439011' });
    expect(res.status).toBe(201);
    expect(res.body.data.user).not.toBe('507f1f77bcf86cd799439011');
  });

  it('lists only the logged-in user\'s applications', async () => {
    await createApp();
    const otherToken = await registerUser({ email: 'other@example.com' });
    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ company: 'Secret Co', role: 'Dev' });

    const res = await request(app).get('/api/applications').set(auth());
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(1);
    expect(res.body.data[0].company).toBe('Frigga Cloud');
  });

  it('filters by status and searches by company or role', async () => {
    await createApp({ company: 'Google', role: 'SDE', status: 'Interview' });
    await createApp({ company: 'Microsoft', role: 'Frontend Intern', status: 'Rejected' });

    const byStatus = await request(app).get('/api/applications?status=Interview').set(auth());
    expect(byStatus.body.data.map((a) => a.company)).toEqual(['Google']);

    const bySearch = await request(app).get('/api/applications?search=frontend').set(auth());
    expect(bySearch.body.data.map((a) => a.company)).toEqual(['Microsoft']);

    // Regex special characters must not crash the search
    const special = await request(app).get('/api/applications?search=C%2B%2B').set(auth());
    expect(special.status).toBe(200);

    const badStatus = await request(app).get('/api/applications?status=Maybe').set(auth());
    expect(badStatus.status).toBe(400);
  });

  it('gets, updates and deletes an application', async () => {
    const created = await createApp();

    const got = await request(app).get(`/api/applications/${created._id}`).set(auth());
    expect(got.status).toBe(200);

    const updated = await request(app)
      .put(`/api/applications/${created._id}`)
      .set(auth())
      .send({ status: 'Interview', notes: 'Technical round on Monday' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.status).toBe('Interview');
    expect(updated.body.data.company).toBe('Frigga Cloud'); // unchanged

    const deleted = await request(app).delete(`/api/applications/${created._id}`).set(auth());
    expect(deleted.status).toBe(200);

    const gone = await request(app).get(`/api/applications/${created._id}`).set(auth());
    expect(gone.status).toBe(404);
  });

  it('rejects an update that blanks the company or has an empty body', async () => {
    const created = await createApp();
    const blank = await request(app)
      .put(`/api/applications/${created._id}`)
      .set(auth())
      .send({ company: '' });
    expect(blank.status).toBe(400);

    const empty = await request(app).put(`/api/applications/${created._id}`).set(auth()).send({});
    expect(empty.status).toBe(400);
  });

  it('rejects an empty appliedDate instead of silently wiping the date', async () => {
    const created = await createApp();
    for (const appliedDate of ['', null]) {
      const res = await request(app)
        .put(`/api/applications/${created._id}`)
        .set(auth())
        .send({ appliedDate });
      expect(res.status).toBe(400);
      expect(res.body.details).toEqual([{ field: 'appliedDate', message: 'Applied date cannot be empty' }]);
    }
    const unchanged = await request(app).get(`/api/applications/${created._id}`).set(auth());
    expect(unchanged.body.data.appliedDate).not.toBeNull();
  });

  it('returns 404 for another user\'s application and 400 for a bad id', async () => {
    const created = await createApp();
    const otherToken = await registerUser({ email: 'other@example.com' });

    const res = await request(app)
      .get(`/api/applications/${created._id}`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(res.status).toBe(404);

    const del = await request(app)
      .delete(`/api/applications/${created._id}`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(del.status).toBe(404);

    const bad = await request(app).get('/api/applications/not-an-id').set(auth());
    expect(bad.status).toBe(400);
  });

  it('returns counts per status in /stats', async () => {
    await createApp({ status: 'Applied' });
    await createApp({ status: 'Interview' });
    await createApp({ status: 'Interview' });

    const res = await request(app).get('/api/applications/stats').set(auth());
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({
      total: 3,
      byStatus: { Applied: 1, Interview: 2, Offer: 0, Rejected: 0 },
    });
  });
});
