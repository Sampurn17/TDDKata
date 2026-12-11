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

    it('returns 400 when cancelling after event start', async () => {
      const bookRes = await request(app)
        .post(`/api/events/${futureEvent._id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });
      const bookingId = bookRes.body._id;

      // Move event date to past
      futureEvent.date_time = new Date(Date.now() - 3600000);
      await futureEvent.save();

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(cancelRes.status).toBe(400);
    });

    it('returns 400 when cancelling with malformed booking id', async () => {
      const res = await request(app)
        .post('/api/bookings/not-a-valid-id/cancel')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(400);
    });

    it('does not crash when cancelling booking for deleted event, restores no seats', async () => {
      const bookRes = await request(app)
        .post(`/api/events/${futureEvent._id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });
      const bookingId = bookRes.body._id;

      // Delete the event
      await Event.findByIdAndDelete(futureEvent._id);

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);
      // Should not crash; booking status should still update to cancelled
      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.status).toBe('cancelled');
    });

    it('handles two concurrent cancels: only first succeeds, seats restored once', async () => {
      const bookRes = await request(app)
        .post(`/api/events/${futureEvent._id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 3 });
      const bookingId = bookRes.body._id;

      const eventBefore = await Event.findById(futureEvent._id);
      expect(eventBefore.seats_available).toBe(7); // 10 - 3

      // Fire two cancels simultaneously
      const [cancel1, cancel2] = await Promise.all([
        request(app)
          .post(`/api/bookings/${bookingId}/cancel`)
          .set('Authorization', `Bearer ${userToken}`),
        request(app)
          .post(`/api/bookings/${bookingId}/cancel`)
          .set('Authorization', `Bearer ${userToken}`),
      ]);

      // Exactly one should succeed (200), one should fail (400)
      const statuses = [cancel1.status, cancel2.status].sort();
      expect(statuses).toEqual([200, 400]);

      // Seats should be restored exactly once
      const eventAfter = await Event.findById(futureEvent._id);
      expect(eventAfter.seats_available).toBe(10);
    });
  });

  describe('GET /api/bookings', () => {
    it('returns 403 for non-admin users', async () => {
      const res = await request(app)
        .get('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(403);
    });

    it('returns all bookings for admin users', async () => {
      // Create admin user
      const adminRes = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Admin User',
          email: 'admin@example.com',
          password: 'password123',
          role: 'admin',
          adminCode: process.env.ADMIN_SECRET,
        });
      const adminToken = adminRes.body.token;

      // Create some bookings
      await request(app)
        .post(`/api/events/${futureEvent._id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      await request(app)
        .post(`/api/events/${futureEvent._id}/book`)
        .set('Authorization', `Bearer ${otherToken}`)
        .send({ tickets: 1 });

      const res = await request(app)
        .get('/api/bookings')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
    });
  });
});
