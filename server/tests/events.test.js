require('dotenv').config();
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Event = require('../src/models/Event');

// Top-level helper - accessible to all describe blocks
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
      adminCode: process.env.ADMIN_SECRET,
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

      const res = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.map((e) => e.event_code)).toContain('UPCOMING');
      expect(res.body.map((e) => e.event_code)).not.toContain('PAST');
    });
  });

  describe('GET /api/events/search', () => {
    beforeEach(async () => {
      const now = Date.now();
      const inTwoMonths = new Date(now + 60 * 24 * 60 * 60 * 1000); // +60 days
      const inThreeMonths = new Date(now + 90 * 24 * 60 * 60 * 1000); // +90 days
      
      await Event.create([
        sampleEvent({
          event_code: 'E1',
          name: 'Rock Concert',
          venue: 'Arena A',
          category: 'Music',
          date_time: inTwoMonths.toISOString(),
          ticket_price: 40,
        }),
        sampleEvent({
          event_code: 'E2',
          name: 'Tech Conf',
          venue: 'Hall B',
          category: 'Conference',
          date_time: inThreeMonths.toISOString(),
          ticket_price: 120,
        }),
      ]);
    });

    it('filters by name, venue, category, date range, and price range', async () => {
      const now = Date.now();
      const inTwoMonthsStart = new Date(now + 55 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      const inThreeMonthsEnd = new Date(now + 95 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      const inTwoPointFiveMonths = new Date(now + 75 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      
      const byName = await request(app)
        .get('/api/events/search?name=Rock')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byName.status).toBe(200);
      expect(byName.body).toHaveLength(1);
      expect(byName.body[0].event_code).toBe('E1');

      const byVenue = await request(app)
        .get('/api/events/search?venue=Hall')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byVenue.status).toBe(200);
      expect(byVenue.body).toHaveLength(1);
      expect(byVenue.body[0].event_code).toBe('E2');

      const byCategory = await request(app)
        .get('/api/events/search?category=Music')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byCategory.status).toBe(200);
      expect(byCategory.body).toHaveLength(1);

      const byDate = await request(app)
        .get(`/api/events/search?startDate=${inTwoPointFiveMonths}&endDate=${inThreeMonthsEnd}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(byDate.status).toBe(200);
      expect(byDate.body).toHaveLength(1);
      expect(byDate.body[0].event_code).toBe('E2');

      const byPrice = await request(app)
        .get('/api/events/search?minPrice=30&maxPrice=60')
        .set('Authorization', `Bearer ${userToken}`);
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

  describe('GET /api/events - additional auth and filtering', () => {
    it('returns 401 without a token', async () => {
      const res = await request(app).get('/api/events').set('Authorization', '');
      expect(res.status).toBe(401);
    });

    it('excludes past events by default', async () => {
      await Event.create(sampleEvent({
        event_code: 'FUTURE',
        date_time: new Date(Date.now() + 86400000),
      }));
      await Event.create(sampleEvent({
        event_code: 'PAST',
        date_time: new Date(Date.now() - 86400000),
      }));

      const res = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
      expect(res.body.map((e) => e.event_code)).toContain('FUTURE');
      expect(res.body.map((e) => e.event_code)).not.toContain('PAST');
    });
  });

  describe('GET /api/events/:id', () => {
    it('returns a single event by id', async () => {
      const ev = await Event.create(sampleEvent({ event_code: 'SINGLE' }));

      const res = await request(app)
        .get(`/api/events/${ev._id}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
      expect(res.body._id).toBe(ev._id.toString());
      expect(res.body.event_code).toBe('SINGLE');
    });

    it('returns 404 for unknown event id', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .get(`/api/events/${fakeId}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(404);
    });

    it('returns 400 for malformed event id', async () => {
      const res = await request(app)
        .get('/api/events/not-a-valid-id')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/events/search - with invalid regex', () => {
    it('returns 200 not 500 for invalid regex like "("', async () => {
      const res = await request(app)
        .get('/api/events/search?name=(')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });
  });

  describe('GET /api/events/search - sorting', () => {
    beforeEach(async () => {
      const now = Date.now();
      const day1 = new Date(now + 30 * 24 * 60 * 60 * 1000); // +30 days
      const day2 = new Date(now + 31 * 24 * 60 * 60 * 1000); // +31 days
      const day3 = new Date(now + 32 * 24 * 60 * 60 * 1000); // +32 days
      
      await Event.create([
        sampleEvent({
          event_code: 'E1',
          name: 'Concert A',
          date_time: day1.toISOString(),
          ticket_price: 50,
        }),
        sampleEvent({
          event_code: 'E2',
          name: 'Concert B',
          date_time: day2.toISOString(),
          ticket_price: 30,
        }),
        sampleEvent({
          event_code: 'E3',
          name: 'Concert C',
          date_time: day3.toISOString(),
          ticket_price: 70,
        }),
      ]);
    });

    it('supports sort=upcoming (default)', async () => {
      const res = await request(app)
        .get('/api/events/search?sort=upcoming')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
      const codes = res.body.map((e) => e.event_code);
      expect(codes).toEqual(['E1', 'E2', 'E3']);
    });

    it('supports sort=price_asc', async () => {
      const res = await request(app)
        .get('/api/events/search?sort=price_asc')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
      const prices = res.body.map((e) => e.ticket_price);
      expect(prices).toEqual([30, 50, 70]);
    });

    it('supports sort=price_desc', async () => {
      const res = await request(app)
        .get('/api/events/search?sort=price_desc')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
      const prices = res.body.map((e) => e.ticket_price);
      expect(prices).toEqual([70, 50, 30]);
    });
  });

  describe('POST /api/events - optional fields and validation', () => {
    it('accepts optional image and description fields', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(sampleEvent({
          image: 'https://example.com/image.jpg',
          description: 'A wonderful event',
        }));

      expect(res.status).toBe(201);
      expect(res.body.image).toBe('https://example.com/image.jpg');
      expect(res.body.description).toBe('A wonderful event');
    });

    it('rejects negative price', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(sampleEvent({ ticket_price: -10 }));

      expect(res.status).toBe(400);
    });

    it('rejects negative seats_available', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(sampleEvent({ seats_available: -5 }));

      expect(res.status).toBe(400);
    });

    it('rejects non-integer seats_available', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(sampleEvent({ seats_available: 10.5 }));

      expect(res.status).toBe(400);
    });
  });

  describe('PUT /api/events/:id - validation', () => {
    it('rejects negative price on update', async () => {
      const ev = await Event.create(sampleEvent());

      const res = await request(app)
        .put(`/api/events/${ev._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ticket_price: -20 });

      expect(res.status).toBe(400);
    });

    it('rejects negative seats on update', async () => {
      const ev = await Event.create(sampleEvent());

      const res = await request(app)
        .put(`/api/events/${ev._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats_available: -1 });

      expect(res.status).toBe(400);
    });

    it('rejects non-integer seats on update', async () => {
      const ev = await Event.create(sampleEvent());

      const res = await request(app)
        .put(`/api/events/${ev._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats_available: 5.75 });

      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/events/:id/add-seats - validation', () => {
    it('rejects 0 seats', async () => {
      const ev = await Event.create(sampleEvent());

      const res = await request(app)
        .post(`/api/events/${ev._id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 0 });

      expect(res.status).toBe(400);
    });

    it('rejects negative seats', async () => {
      const ev = await Event.create(sampleEvent());

      const res = await request(app)
        .post(`/api/events/${ev._id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: -5 });

      expect(res.status).toBe(400);
    });

    it('rejects non-integer seats', async () => {
      const ev = await Event.create(sampleEvent());

      const res = await request(app)
        .post(`/api/events/${ev._id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 2.5 });

      expect(res.status).toBe(400);
    });

    it('rejects non-numeric seats', async () => {
      const ev = await Event.create(sampleEvent());

      const res = await request(app)
        .post(`/api/events/${ev._id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 'ten' });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/events/search - auth and filtering', () => {
    it('returns 401 without a token', async () => {
      const res = await request(app)
        .get('/api/events/search?name=Concert')
        .set('Authorization', '');

      expect(res.status).toBe(401);
    });

    it('excludes past events by default', async () => {
      await Event.create(sampleEvent({
        event_code: 'FUTURE_SEARCH',
        name: 'Future Concert',
        date_time: new Date(Date.now() + 86400000),
      }));
      await Event.create(sampleEvent({
        event_code: 'PAST_SEARCH',
        name: 'Past Concert',
        date_time: new Date(Date.now() - 86400000),
      }));

      const res = await request(app)
        .get('/api/events/search')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.map((e) => e.event_code)).toContain('FUTURE_SEARCH');
      expect(res.body.map((e) => e.event_code)).not.toContain('PAST_SEARCH');
    });
  });

  describe('GET /api/events/:id - auth', () => {
    it('returns 401 without a token', async () => {
      const ev = await Event.create(sampleEvent({ event_code: 'NO_TOKEN_TEST' }));

      const res = await request(app)
        .get(`/api/events/${ev._id}`)
        .set('Authorization', '');

      expect(res.status).toBe(401);
    });
  });
});
