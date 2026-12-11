require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const Event = require('./models/Event');
const User = require('./models/User');

const seedEvents = [
  {
    event_code: 'JAZZ-2027',
    name: 'Midnight Jazz Quartet',
    venue: 'Blue Note Hall',
    category: 'Music',
    date_time: new Date(Date.now() + 7 * 86400000),
    ticket_price: 45,
    seats_available: 80,
    image: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=800&q=80',
    description: 'An evening of modern jazz standards performed live by a four-piece ensemble.',
  },
  {
    event_code: 'TECH-2027',
    name: 'Systems Engineering Summit',
    venue: 'Civic Convention Center',
    category: 'Conference',
    date_time: new Date(Date.now() + 14 * 86400000),
    ticket_price: 120,
    seats_available: 150,
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80',
    description: 'Full-day technical talks on distributed systems, observability, and reliability.',
  },
  {
    event_code: 'DESIGN-2027',
    name: 'Typography & Grid Workshop',
    venue: 'Studio 4B',
    category: 'Workshop',
    date_time: new Date(Date.now() + 21 * 86400000),
    ticket_price: 65,
    seats_available: 30,
    image: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=800&q=80',
    description: 'Hands-on session covering editorial grid systems and interface typography.',
  },
];

const runSeed = async () => {
  await connectDB();

  // Seed events
  for (const ev of seedEvents) {
    await Event.findOneAndUpdate({ event_code: ev.event_code }, ev, { upsert: true, new: true });
  }
  console.log(`Seeded ${seedEvents.length} events.`);

  // Seed users (documented in .env.example)
  // Admin: admin@example.com / password123 (use with adminCode from .env.example)
  const adminHash = await bcrypt.hash('password123', 10);
  await User.findOneAndUpdate(
    { email: 'admin@example.com' },
    { name: 'Admin User', email: 'admin@example.com', password: adminHash, role: 'admin' },
    { upsert: true, new: true }
  );

  // User: user@example.com / password123
  const userHash = await bcrypt.hash('password123', 10);
  await User.findOneAndUpdate(
    { email: 'user@example.com' },
    { name: 'Demo User', email: 'user@example.com', password: userHash, role: 'user' },
    { upsert: true, new: true }
  );

  console.log('Seeded 2 users: admin@example.com (admin), user@example.com (user)');
  await mongoose.connection.close();
};

runSeed().catch((err) => {
  console.error(err);
  process.exit(1);
});
