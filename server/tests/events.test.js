require('dotenv').config();
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Event = require('../src/models/Event');

describe('Events API', () => {
  let adminToken;
  let userToken;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    await connectDB();
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Event.deleteMany({});

    await request(app).post('/api/auth/register').send({
      name: 'Admin',
      email: 'admin@example.com',
      password: 'password123',
      role: 'admin',
    });
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@example.com',
      password: 'password123',
    });
    adminToken = adminLogin.body.token;

    await request(app).post('/api/auth/register').send({
      name: 'User',
      email: 'user@example.com',
      password: 'password123',
    });
    const userLogin = await request(app).post('/api/auth/login').send({
      email: 'user@example.com',
      password: 'password123',
    });
    userToken = userLogin.body.token;
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  const sampleEvent = (overrides = {}) => ({
    event_code: 'EVT001',
    name: 'Jazz Night',
    venue: 'Blue Note',
    category: 'Music',
    date_time: new Date(Date.now() + 86400000).toISOString(),
    ticket_price: 50,
    seats_available: 100,
    ...overrides,
  });

  describe('POST /api/events', () => {
    it('allows admin to create an event (201)', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(sampleEvent());

      expect(res.status).toBe(201);
      expect(res.body.event_code).toBe('EVT001');
    });

    it('forbids non-admin user from creating an event (403)', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send(sampleEvent());

      expect(res.status).toBe(403);
    });

    it('returns 400 for duplicate event_code', async () => {
      await Event.create(sampleEvent());

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(sampleEvent({ name: 'Another Jazz Night' }));

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/events', () => {
    it('returns upcoming events', async () => {
      await Event.create(sampleEvent({ event_code: 'UPCOMING', date_time: new Date(Date.now() + 86400000) }));
      await Event.create(sampleEvent({ event_code: 'PAST', date_time: new Date(Date.now() - 86400000) }));

      const res = await request(app).get('/api/events');

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.map((e) => e.event_code)).toContain('UPCOMING');
      expect(res.body.map((e) => e.event_code)).not.toContain('PAST');
    });
  });

  describe('GET /api/events/search', () => {
    beforeEach(async () => {
      await Event.create([
        sampleEvent({
          event_code: 'E1',
          name: 'Rock Concert',
          venue: 'Arena A',
          category: 'Music',
          date_time: new Date('2027-05-10T18:00:00Z'),
          ticket_price: 40,
        }),
        sampleEvent({
          event_code: 'E2',
          name: 'Tech Conf',
          venue: 'Hall B',
          category: 'Conference',
          date_time: new Date('2027-06-15T09:00:00Z'),
          ticket_price: 120,
        }),
      ]);
    });

    it('filters by name, venue, category, date range, and price range', async () => {
      const byName = await request(app).get('/api/events/search?name=Rock');
      expect(byName.status).toBe(200);
      expect(byName.body).toHaveLength(1);
      expect(byName.body[0].event_code).toBe('E1');

      const byVenue = await request(app).get('/api/events/search?venue=Hall');
      expect(byVenue.status).toBe(200);
      expect(byVenue.body).toHaveLength(1);
      expect(byVenue.body[0].event_code).toBe('E2');

      const byCategory = await request(app).get('/api/events/search?category=Music');
      expect(byCategory.status).toBe(200);
      expect(byCategory.body).toHaveLength(1);

      const byDate = await request(app).get(
        '/api/events/search?startDate=2027-06-01&endDate=2027-06-30'
      );
      expect(byDate.status).toBe(200);
      expect(byDate.body).toHaveLength(1);
      expect(byDate.body[0].event_code).toBe('E2');

      const byPrice = await request(app).get('/api/events/search?minPrice=30&maxPrice=60');
      expect(byPrice.status).toBe(200);
      expect(byPrice.body).toHaveLength(1);
      expect(byPrice.body[0].event_code).toBe('E1');
    });
  });

  describe('PUT and DELETE /api/events/:id', () => {
    it('allows admin to update and blocks duplicate event_code', async () => {
      const e1 = await Event.create(sampleEvent({ event_code: 'E1' }));
      await Event.create(sampleEvent({ event_code: 'E2' }));

      const dupRes = await request(app)
        .put(`/api/events/${e1._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ event_code: 'E2' });
      expect(dupRes.status).toBe(400);

      const okRes = await request(app)
        .put(`/api/events/${e1._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Updated Name' });
      expect(okRes.status).toBe(200);
      expect(okRes.body.name).toBe('Updated Name');
    });

    it('forbids non-admin from updating or deleting', async () => {
      const e1 = await Event.create(sampleEvent({ event_code: 'E1' }));

      const putRes = await request(app)
        .put(`/api/events/${e1._id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ name: 'Nope' });
      expect(putRes.status).toBe(403);

      const delRes = await request(app)
        .delete(`/api/events/${e1._id}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(delRes.status).toBe(403);
    });

    it('allows admin to delete an event', async () => {
      const e1 = await Event.create(sampleEvent({ event_code: 'E1' }));

      const res = await request(app)
        .delete(`/api/events/${e1._id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('allows admin to increment seats_available and forbids non-admin', async () => {
      const e1 = await Event.create(sampleEvent({ seats_available: 10 }));

      const userRes = await request(app)
        .post(`/api/events/${e1._id}/add-seats`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ seats: 5 });
      expect(userRes.status).toBe(403);

      const adminRes = await request(app)
        .post(`/api/events/${e1._id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 5 });
      expect(adminRes.status).toBe(200);
      expect(adminRes.body.seats_available).toBe(15);
    });
  });
});
