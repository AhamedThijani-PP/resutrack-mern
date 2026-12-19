const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const Application = require('../models/Application');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await Application.deleteMany({});
});

describe('ResuTrack API', () => {
  test('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('POST /api/applications creates a job application', async () => {
    const res = await request(app).post('/api/applications').send({
      company: 'Acme Labs',
      role: 'Full Stack Intern',
      jobDescription: 'React, Node.js, Express, MongoDB REST APIs',
      status: 'Wishlist'
    });
    expect(res.statusCode).toBe(201);
    expect(res.body.data.company).toBe('Acme Labs');
  });

  test('POST /api/applications rejects missing required fields', async () => {
    const res = await request(app).post('/api/applications').send({ company: 'Acme Labs' });
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('PATCH /api/applications/:id updates status', async () => {
    const created = await Application.create({
      company: 'Cloudify',
      role: 'MERN Developer',
      jobDescription: 'MongoDB Express React Node',
      status: 'Wishlist'
    });

    const res = await request(app)
      .patch(`/api/applications/${created._id}`)
      .send({ status: 'Applied' });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe('Applied');
  });

  test('GET /api/applications/:id returns 400 on invalid ObjectId', async () => {
    const res = await request(app).get('/api/applications/not-a-valid-id');
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('DELETE /api/applications/:id deletes record', async () => {
    const created = await Application.create({
      company: 'DataWorks',
      role: 'Data Analyst',
      jobDescription: 'Python SQL Pandas Statistics'
    });

    const res = await request(app).delete(`/api/applications/${created._id}`);
    expect(res.statusCode).toBe(200);
    const check = await Application.findById(created._id);
    expect(check).toBeNull();
  });
});
