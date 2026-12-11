require('dotenv').config();
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Event = require('../src/models/Event');
const Booking = require('../src/models/Booking');

describe('Auth API', () => {
  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    await connectDB();
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Event.deleteMany({});
    await Booking.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('POST /api/auth/register', () => {
    it('registers a new user with default role "user"', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Alice',
          email: 'alice@example.com',
          password: 'password123',
        });

      expect(res.status).toBe(201);
      expect(res.body.user).toBeDefined();
      expect(res.body.user.email).toBe('alice@example.com');
      expect(res.body.user.role).toBe('user');
    });

    it('registers a new user with optional role "admin"', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Admin User',
          email: 'admin@example.com',
          password: 'password123',
          role: 'admin',
          adminCode: process.env.ADMIN_SECRET,
        });

      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe('admin');
    });

    it('returns an error for duplicate email', async () => {
      await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Alice',
          email: 'alice@example.com',
          password: 'password123',
        });

      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Alice Two',
          email: 'alice@example.com',
          password: 'password456',
        });

      expect(res.status).toBeGreaterThanOrEqual(400);
      expect(res.status).toBeLessThan(500);
    });

    it('rejects admin role unless adminCode matches ADMIN_SECRET', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Fake Admin',
          email: 'fake@example.com',
          password: 'password123',
          role: 'admin',
          adminCode: 'wrong_code',
        });

      expect(res.status).toBe(403);
    });

    it('accepts admin role when adminCode matches ADMIN_SECRET', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Real Admin',
          email: 'realadmin@example.com',
          password: 'password123',
          role: 'admin',
          adminCode: process.env.ADMIN_SECRET,
        });

      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe('admin');
    });

    it('returns 400 when email is missing', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'No Email',
          password: 'password123',
        });

      expect(res.status).toBe(400);
    });

    it('returns 400 when password is missing', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'No Password',
          email: 'nopass@example.com',
        });

      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Bob',
          email: 'bob@example.com',
          password: 'password123',
        });
    });

    it('returns a JWT on valid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'bob@example.com',
          password: 'password123',
        });

      expect(res.status).toBe(200);
      expect(typeof res.body.token).toBe('string');
      expect(res.body.token.length).toBeGreaterThan(0);
    });

    it('returns an error on invalid password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'bob@example.com',
          password: 'wrongpassword',
        });

      expect(res.status).toBe(401);
    });

    it('returns 400 when email is missing', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          password: 'password123',
        });

      expect(res.status).toBe(400);
    });

    it('returns 400 when password is missing', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'bob@example.com',
        });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/auth/me', () => {
    it('returns 401 without a token', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.status).toBe(401);
    });

    it('returns 200 with user profile and wishlist data', async () => {
      const ev = await Event.create({
        event_code: 'W1',
        name: 'Wishlist Event',
        venue: 'Hall',
        category: 'Music',
        date_time: new Date(Date.now() + 86400000),
        ticket_price: 30,
        seats_available: 10,
      });

      await request(app).post('/api/auth/register').send({
        name: 'Cara',
        email: 'cara@example.com',
        password: 'password123',
      });
      const loginRes = await request(app).post('/api/auth/login').send({
        email: 'cara@example.com',
        password: 'password123',
      });
      const token = loginRes.body.token;

      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);
      expect(meRes.status).toBe(200);
      expect(meRes.body.email).toBe('cara@example.com');
      expect(meRes.body.name).toBe('Cara');
      expect(Array.isArray(meRes.body.wishlist)).toBe(true);
    });
  });

  describe('POST /api/users/wishlist/:eventId', () => {
    it('toggles saved event IDs in wishlist', async () => {
      const ev = await Event.create({
        event_code: 'W1',
        name: 'Wishlist Event',
        venue: 'Hall',
        category: 'Music',
        date_time: new Date(Date.now() + 86400000),
        ticket_price: 30,
        seats_available: 10,
      });

      await request(app).post('/api/auth/register').send({
        name: 'Cara',
        email: 'cara@example.com',
        password: 'password123',
      });
      const loginRes = await request(app).post('/api/auth/login').send({
        email: 'cara@example.com',
        password: 'password123',
      });
      const token = loginRes.body.token;

      const addRes = await request(app)
        .post(`/api/users/wishlist/${ev._id}`)
        .set('Authorization', `Bearer ${token}`);
      expect(addRes.status).toBe(200);
      expect(addRes.body.wishlist).toContain(String(ev._id));

      const removeRes = await request(app)
        .post(`/api/users/wishlist/${ev._id}`)
        .set('Authorization', `Bearer ${token}`);
      expect(removeRes.status).toBe(200);
      expect(removeRes.body.wishlist).not.toContain(String(ev._id));
    });
  });
});
