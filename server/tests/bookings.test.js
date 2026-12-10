require('dotenv').config();
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Event = require('../src/models/Event');
const Booking = require('../src/models/Booking');

describe('Bookings API', () => {
  let userToken;
  let otherToken;
  let futureEvent;
  let pastEvent;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    await connectDB();
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Event.deleteMany({});
    await Booking.deleteMany({});

    await request(app).post('/api/auth/register').send({
      name: 'User One',
      email: 'user1@example.com',
      password: 'password123',
    });
    const login1 = await request(app).post('/api/auth/login').send({
      email: 'user1@example.com',
      password: 'password123',
    });
    userToken = login1.body.token;

    await request(app).post('/api/auth/register').send({
      name: 'User Two',
      email: 'user2@example.com',
      password: 'password123',
    });
    const login2 = await request(app).post('/api/auth/login').send({
      email: 'user2@example.com',
      password: 'password123',
    });
    otherToken = login2.body.token;

    futureEvent = await Event.create({
      event_code: 'FUT1',
      name: 'Future Show',
      venue: 'Main Hall',
      category: 'Music',
      date_time: new Date(Date.now() + 86400000),
      ticket_price: 25,
      seats_available: 10,
    });

    pastEvent = await Event.create({
      event_code: 'PAST1',
      name: 'Past Show',
      venue: 'Old Hall',
      category: 'Music',
      date_time: new Date(Date.now() - 86400000),
      ticket_price: 25,
      seats_available: 10,
    });
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('POST /api/events/:id/book', () => {
    it('books tickets, decrements seats_available, and saves total_price, booked_at, status', async () => {
      const res = await request(app)
        .post(`/api/events/${futureEvent._id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 3 });

      expect(res.status).toBe(201);
      expect(res.body.tickets).toBe(3);
      expect(res.body.total_price).toBe(75);
      expect(res.body.booked_at).toBeDefined();
      expect(res.body.status).toBe('confirmed');

      const updated = await Event.findById(futureEvent._id);
      expect(updated.seats_available).toBe(7);
    });

    it('rejects tickets < 1, non-integers, tickets > seats_available, and past events without changing seats', async () => {
      const invalidCases = [
        { eventId: futureEvent._id, tickets: 0 },
        { eventId: futureEvent._id, tickets: 1.5 },
        { eventId: futureEvent._id, tickets: 11 },
        { eventId: pastEvent._id, tickets: 2 },
      ];

      for (const c of invalidCases) {
        const res = await request(app)
          .post(`/api/events/${c.eventId}/book`)
          .set('Authorization', `Bearer ${userToken}`)
          .send({ tickets: c.tickets });
        expect(res.status).toBe(400);
      }

      const f = await Event.findById(futureEvent._id);
      const p = await Event.findById(pastEvent._id);
      expect(f.seats_available).toBe(10);
      expect(p.seats_available).toBe(10);
    });
  });

  describe('GET /api/bookings/me', () => {
    it('returns only the caller bookings', async () => {
      await request(app)
        .post(`/api/events/${futureEvent._id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      await request(app)
        .post(`/api/events/${futureEvent._id}/book`)
        .set('Authorization', `Bearer ${otherToken}`)
        .send({ tickets: 1 });

      const res = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].tickets).toBe(2);
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    it('allows owner to cancel before event start, restores seats, and blocks double-cancel', async () => {
      const bookRes = await request(app)
        .post(`/api/events/${futureEvent._id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 4 });
      const bookingId = bookRes.body._id;

      const otherRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${otherToken}`);
      expect(otherRes.status).toBe(403);

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.status).toBe('cancelled');

      const updated = await Event.findById(futureEvent._id);
      expect(updated.seats_available).toBe(10);

      const doubleRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(doubleRes.status).toBe(400);
    });
  });
});
