import { useEffect, useState } from 'react';
import { apiRequest } from './api';

const parseRoleFromToken = (token) => {
  try {
    return JSON.parse(atob(token.split('.')[1])).role || 'user';
  } catch {
    return 'user';
  }
};

const emptyEventForm = {
  event_code: '',
  name: '',
  venue: '',
  category: '',
  date_time: '',
  ticket_price: '',
  seats_available: '',
};

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [role, setRole] = useState(() => localStorage.getItem('role') || '');
  const [tab, setTab] = useState('events');
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [authError, setAuthError] = useState('');

  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [filters, setFilters] = useState({
    name: '',
    venue: '',
    category: '',
    startDate: '',
    endDate: '',
    minPrice: '',
    maxPrice: '',
  });
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [tickets, setTickets] = useState(1);
  const [statusMsg, setStatusMsg] = useState('');

  const [eventForm, setEventForm] = useState(emptyEventForm);
  const [editingId, setEditingId] = useState(null);
  const [seatsToAdd, setSeatsToAdd] = useState({});

  const fetchEvents = async (activeFilters = filters) => {
    const params = new URLSearchParams();
    Object.entries(activeFilters).forEach(([k, v]) => {
      if (v !== '') params.set(k, v);
    });
    const query = params.toString();
    const path = query ? `/events/search?${query}` : '/events';
    const data = await apiRequest(path);
    setEvents(data);
  };

  const fetchBookings = async () => {
    if (!token) return;
    const data = await apiRequest('/bookings/me');
    setBookings(data);
  };

  useEffect(() => {
    fetchEvents().catch((err) => setStatusMsg(err.message));
  }, []);

  useEffect(() => {
    if (token && tab === 'bookings') {
      fetchBookings().catch((err) => setStatusMsg(err.message));
    }
  }, [token, tab]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      if (authMode === 'register') {
        await apiRequest('/auth/register', {
          method: 'POST',
          body: JSON.stringify(authForm),
        });
      }
      const { token: jwt } = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: authForm.email, password: authForm.password }),
      });
      const userRole = parseRoleFromToken(jwt);
      localStorage.setItem('token', jwt);
      localStorage.setItem('role', userRole);
      setToken(jwt);
      setRole(userRole);
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    setToken('');
    setRole('');
    setTab('events');
  };

  const handleBook = async (e) => {
    e.preventDefault();
    if (!selectedEvent) return;
    try {
      await apiRequest(`/events/${selectedEvent._id}/book`, {
        method: 'POST',
        body: JSON.stringify({ tickets: Number(tickets) }),
      });
      setStatusMsg(`Booked ${tickets} ticket(s) for ${selectedEvent.name}`);
      setSelectedEvent(null);
      setTickets(1);
      fetchEvents();
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    try {
      await apiRequest(`/bookings/${bookingId}/cancel`, { method: 'POST' });
      setStatusMsg('Booking cancelled and seats restored.');
      fetchBookings();
      fetchEvents();
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...eventForm,
        ticket_price: Number(eventForm.ticket_price),
        seats_available: Number(eventForm.seats_available),
      };
      if (editingId) {
        await apiRequest(`/events/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setStatusMsg('Event updated.');
      } else {
        await apiRequest('/events', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setStatusMsg('Event created.');
      }
      setEventForm(emptyEventForm);
      setEditingId(null);
      fetchEvents();
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  const handleEditClick = (ev) => {
    setEditingId(ev._id);
    setEventForm({
      event_code: ev.event_code,
      name: ev.name,
      venue: ev.venue,
      category: ev.category,
      date_time: new Date(ev.date_time).toISOString().slice(0, 16),
      ticket_price: ev.ticket_price,
      seats_available: ev.seats_available,
    });
  };

  const handleDeleteEvent = async (id) => {
    try {
      await apiRequest(`/events/${id}`, { method: 'DELETE' });
      setStatusMsg('Event deleted.');
      fetchEvents();
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  const handleAddSeats = async (id) => {
    const seats = Number(seatsToAdd[id]);
    if (!seats || seats < 1) return;
    try {
      await apiRequest(`/events/${id}/add-seats`, {
        method: 'POST',
        body: JSON.stringify({ seats }),
      });
      setSeatsToAdd({ ...seatsToAdd, [id]: '' });
      setStatusMsg(`Added ${seats} seat(s).`);
      fetchEvents();
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="max-w-5xl mx-auto p-6 space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-6">
            <h1 className="text-2xl font-bold tracking-tight">Event Booking</h1>
            <nav className="flex gap-2">
              <button
                type="button"
                onClick={() => setTab('events')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition ${
                  tab === 'events' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                Events
              </button>
              {token && (
                <button
                  type="button"
                  onClick={() => setTab('bookings')}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition ${
                    tab === 'bookings' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  My Bookings
                </button>
              )}
              {token && role === 'admin' && (
                <button
                  type="button"
                  onClick={() => setTab('admin')}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition ${
                    tab === 'admin' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Admin Panel
                </button>
              )}
            </nav>
          </div>
          {token && (
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-200 text-slate-700">
                {role}
              </span>
              <button
                onClick={handleLogout}
                className="px-3 py-1.5 text-sm font-medium bg-white border border-slate-300 rounded-md hover:bg-slate-100 transition"
              >
                Logout
              </button>
            </div>
          )}
        </header>

        {!token && (
          <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 max-w-md">
            <div className="flex gap-4 mb-4 border-b border-slate-100 pb-2">
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className={`text-sm font-semibold pb-1 ${
                  authMode === 'login' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                className={`text-sm font-semibold pb-1 ${
                  authMode === 'register' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500'
                }`}
              >
                Register
              </button>
            </div>
            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authMode === 'register' && (
                <>
                  <input
                    type="text"
                    placeholder="Name"
                    required
                    value={authForm.name}
                    onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                    className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <select
                    value={authForm.role}
                    onChange={(e) => setAuthForm({ ...authForm, role: e.target.value })}
                    className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </>
              )}
              <input
                type="email"
                placeholder="Email"
                required
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="password"
                placeholder="Password"
                required
                value={authForm.password}
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {authError && <p className="text-red-600 text-sm">{authError}</p>}
              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition"
              >
                {authMode === 'login' ? 'Login' : 'Register'}
              </button>
            </form>
          </section>
        )}

        {statusMsg && (
          <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 text-blue-800 rounded-lg text-sm">
            <span>{statusMsg}</span>
            <button onClick={() => setStatusMsg('')} className="text-xs underline ml-4">
              Dismiss
            </button>
          </div>
        )}

        {tab === 'events' && (
          <>
            <section className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 space-y-3">
              <h2 className="text-sm font-semibold text-slate-700">Search & Filter Events</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <input
                  placeholder="Name"
                  value={filters.name}
                  onChange={(e) => setFilters({ ...filters, name: e.target.value })}
                  className="border border-slate-300 rounded-md px-2.5 py-1.5 text-sm"
                />
                <input
                  placeholder="Venue"
                  value={filters.venue}
                  onChange={(e) => setFilters({ ...filters, venue: e.target.value })}
                  className="border border-slate-300 rounded-md px-2.5 py-1.5 text-sm"
                />
                <input
                  placeholder="Category"
                  value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                  className="border border-slate-300 rounded-md px-2.5 py-1.5 text-sm"
                />
                <input
                  type="date"
                  aria-label="Start Date"
                  value={filters.startDate}
                  onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                  className="border border-slate-300 rounded-md px-2.5 py-1.5 text-sm"
                />
                <input
                  type="date"
                  aria-label="End Date"
                  value={filters.endDate}
                  onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                  className="border border-slate-300 rounded-md px-2.5 py-1.5 text-sm"
                />
                <input
                  type="number"
                  placeholder="Min Price"
                  value={filters.minPrice}
                  onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                  className="border border-slate-300 rounded-md px-2.5 py-1.5 text-sm"
                />
                <input
                  type="number"
                  placeholder="Max Price"
                  value={filters.maxPrice}
                  onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                  className="border border-slate-300 rounded-md px-2.5 py-1.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() => fetchEvents(filters)}
                  className="bg-slate-900 text-white rounded-md px-3 py-1.5 text-sm font-medium hover:bg-slate-800 transition"
                >
                  Apply Filters
                </button>
              </div>
            </section>

            <section className="grid gap-4 md:grid-cols-2">
              {events.map((ev) => {
                const isPast = new Date(ev.date_time) <= new Date();
                const isSoldOut = ev.seats_available < 1;
                const disabled = isPast || isSoldOut || !token;

                return (
                  <div
                    key={ev._id}
                    className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-between space-y-3"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <h3 className="font-bold text-lg leading-snug">{ev.name}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {ev.event_code} · {ev.category} · {ev.venue}
                        </p>
                      </div>
                      <span className="font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md text-sm">
                        ${ev.ticket_price}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <p className="text-xs text-slate-600">
                        {new Date(ev.date_time).toLocaleString()} · {ev.seats_available} seats left
                      </p>
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => {
                          setSelectedEvent(ev);
                          setTickets(1);
                        }}
                        className="px-3.5 py-1.5 rounded-md text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed transition"
                      >
                        {isSoldOut ? 'Sold Out' : isPast ? 'Past Event' : 'Book'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </section>
          </>
        )}

        {tab === 'bookings' && token && (
          <section className="space-y-3">
            <h2 className="text-lg font-semibold">My Bookings</h2>
            {bookings.length === 0 ? (
              <p className="text-sm text-slate-500">No bookings yet.</p>
            ) : (
              <div className="grid gap-3">
                {bookings.map((b) => {
                  const isUpcoming = b.event && new Date(b.event.date_time) > new Date();
                  const canCancel = b.status === 'confirmed' && isUpcoming;
                  return (
                    <div
                      key={b._id}
                      className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div>
                        <h3 className="font-semibold">{b.event?.name || 'Event'}</h3>
                        <p className="text-xs text-slate-500">
                          {b.event?.venue} · {b.event ? new Date(b.event.date_time).toLocaleString() : ''}
                        </p>
                        <p className="text-sm mt-1">
                          {b.tickets} ticket(s) · Total ${b.total_price}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                            b.status === 'confirmed'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {b.status}
                        </span>
                        {canCancel && (
                          <button
                            type="button"
                            onClick={() => handleCancelBooking(b._id)}
                            className="px-3 py-1.5 text-sm font-medium bg-red-50 text-red-700 border border-red-200 rounded-md hover:bg-red-100 transition"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {tab === 'admin' && token && role === 'admin' && (
          <section className="space-y-6">
            <form
              onSubmit={handleSaveEvent}
              className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 space-y-3"
            >
              <h2 className="font-semibold">{editingId ? 'Edit Event' : 'Create Event'}</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  placeholder="Event Code"
                  required
                  value={eventForm.event_code}
                  onChange={(e) => setEventForm({ ...eventForm, event_code: e.target.value })}
                  className="border border-slate-300 rounded-md px-3 py-2 text-sm"
                />
                <input
                  placeholder="Name"
                  required
                  value={eventForm.name}
                  onChange={(e) => setEventForm({ ...eventForm, name: e.target.value })}
                  className="border border-slate-300 rounded-md px-3 py-2 text-sm"
                />
                <input
                  placeholder="Venue"
                  required
                  value={eventForm.venue}
                  onChange={(e) => setEventForm({ ...eventForm, venue: e.target.value })}
                  className="border border-slate-300 rounded-md px-3 py-2 text-sm"
                />
                <input
                  placeholder="Category"
                  required
                  value={eventForm.category}
                  onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}
                  className="border border-slate-300 rounded-md px-3 py-2 text-sm"
                />
                <input
                  type="datetime-local"
                  required
                  value={eventForm.date_time}
                  onChange={(e) => setEventForm({ ...eventForm, date_time: e.target.value })}
                  className="border border-slate-300 rounded-md px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  placeholder="Ticket Price"
                  required
                  value={eventForm.ticket_price}
                  onChange={(e) => setEventForm({ ...eventForm, ticket_price: e.target.value })}
                  className="border border-slate-300 rounded-md px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  placeholder="Seats Available"
                  required
                  value={eventForm.seats_available}
                  onChange={(e) => setEventForm({ ...eventForm, seats_available: e.target.value })}
                  className="border border-slate-300 rounded-md px-3 py-2 text-sm"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
                >
                  {editingId ? 'Update Event' : 'Create Event'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setEventForm(emptyEventForm);
                    }}
                    className="px-4 py-2 bg-slate-200 rounded-md text-sm"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>

            <div className="space-y-3">
              {events.map((ev) => (
                <div
                  key={ev._id}
                  className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="font-semibold">
                      {ev.name} ({ev.event_code})
                    </h3>
                    <p className="text-xs text-slate-500">
                      {ev.venue} · ${ev.ticket_price} · {ev.seats_available} seats
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      placeholder="+Seats"
                      value={seatsToAdd[ev._id] || ''}
                      onChange={(e) => setSeatsToAdd({ ...seatsToAdd, [ev._id]: e.target.value })}
                      className="w-20 border border-slate-300 rounded-md px-2 py-1 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddSeats(ev._id)}
                      className="px-2.5 py-1 text-xs font-medium bg-emerald-600 text-white rounded-md hover:bg-emerald-700"
                    >
                      Add Seats
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEditClick(ev)}
                      className="px-2.5 py-1 text-xs font-medium bg-slate-200 rounded-md hover:bg-slate-300"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteEvent(ev._id)}
                      className="px-2.5 py-1 text-xs font-medium bg-red-600 text-white rounded-md hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {selectedEvent && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
            <form
              onSubmit={handleBook}
              className="bg-white p-5 rounded-xl shadow-lg max-w-sm w-full space-y-3"
            >
              <h3 className="font-bold text-lg">Book {selectedEvent.name}</h3>
              <p className="text-sm text-slate-600">
                ${selectedEvent.ticket_price} per ticket · {selectedEvent.seats_available} available
              </p>
              <input
                type="number"
                min={1}
                max={selectedEvent.seats_available}
                value={tickets}
                onChange={(e) => setTickets(e.target.value)}
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="px-3 py-1.5 text-sm bg-slate-200 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Confirm
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
