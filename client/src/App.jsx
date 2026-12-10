import { useEffect, useState } from 'react';
import { apiRequest } from './api';

const parseRoleFromToken = (token) => {
  try {
    return JSON.parse(atob(token.split('.')[1])).role || 'user';
  } catch {
    return 'user';
  }
};

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [role, setRole] = useState(() => localStorage.getItem('role') || '');
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [authError, setAuthError] = useState('');

  const [events, setEvents] = useState([]);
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

  useEffect(() => {
    fetchEvents().catch((err) => setStatusMsg(err.message));
  }, []);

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

  return (
    <div className="min-h-screen p-6 max-w-5xl mx-auto space-y-6">
      <header className="flex items-center justify-between border-b pb-4">
        <h1 className="text-2xl font-bold">Event Booking</h1>
        {token && (
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-600">Role: {role}</span>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 text-sm bg-slate-200 rounded hover:bg-slate-300"
            >
              Logout
            </button>
          </div>
        )}
      </header>

      {!token && (
        <section className="bg-white p-5 rounded shadow-sm border max-w-md">
          <div className="flex gap-4 mb-4">
            <button
              type="button"
              onClick={() => setAuthMode('login')}
              className={`font-semibold ${authMode === 'login' ? 'text-blue-600 underline' : 'text-slate-500'}`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('register')}
              className={`font-semibold ${authMode === 'register' ? 'text-blue-600 underline' : 'text-slate-500'}`}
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
                  className="w-full border rounded px-3 py-2 text-sm"
                />
                <select
                  value={authForm.role}
                  onChange={(e) => setAuthForm({ ...authForm, role: e.target.value })}
                  className="w-full border rounded px-3 py-2 text-sm"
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
              className="w-full border rounded px-3 py-2 text-sm"
            />
            <input
              type="password"
              placeholder="Password"
              required
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              className="w-full border rounded px-3 py-2 text-sm"
            />
            {authError && <p className="text-red-600 text-sm">{authError}</p>}
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 rounded text-sm font-medium hover:bg-blue-700"
            >
              {authMode === 'login' ? 'Login' : 'Register'}
            </button>
          </form>
        </section>
      )}

      {statusMsg && (
        <div className="p-3 bg-blue-50 border border-blue-200 text-blue-800 rounded text-sm">
          {statusMsg}
        </div>
      )}

      <section className="bg-white p-4 rounded shadow-sm border space-y-3">
        <h2 className="font-semibold">Search & Filter Events</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <input
            placeholder="Name"
            value={filters.name}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
            className="border rounded px-2.5 py-1.5 text-sm"
          />
          <input
            placeholder="Venue"
            value={filters.venue}
            onChange={(e) => setFilters({ ...filters, venue: e.target.value })}
            className="border rounded px-2.5 py-1.5 text-sm"
          />
          <input
            placeholder="Category"
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="border rounded px-2.5 py-1.5 text-sm"
          />
          <input
            type="date"
            aria-label="Start Date"
            value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
            className="border rounded px-2.5 py-1.5 text-sm"
          />
          <input
            type="date"
            aria-label="End Date"
            value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
            className="border rounded px-2.5 py-1.5 text-sm"
          />
          <input
            type="number"
            placeholder="Min Price"
            value={filters.minPrice}
            onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
            className="border rounded px-2.5 py-1.5 text-sm"
          />
          <input
            type="number"
            placeholder="Max Price"
            value={filters.maxPrice}
            onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
            className="border rounded px-2.5 py-1.5 text-sm"
          />
          <button
            type="button"
            onClick={() => fetchEvents(filters)}
            className="bg-slate-800 text-white rounded px-3 py-1.5 text-sm hover:bg-slate-900"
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
            <div key={ev._id} className="bg-white p-4 rounded shadow-sm border space-y-2">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-lg">{ev.name}</h3>
                  <p className="text-xs text-slate-500">
                    {ev.event_code} · {ev.category} · {ev.venue}
                  </p>
                </div>
                <span className="font-semibold text-blue-700">${ev.ticket_price}</span>
              </div>
              <p className="text-sm text-slate-600">
                {new Date(ev.date_time).toLocaleString()} · {ev.seats_available} seats left
              </p>
              <button
                type="button"
                disabled={disabled}
                onClick={() => {
                  setSelectedEvent(ev);
                  setTickets(1);
                }}
                className="px-3 py-1.5 rounded text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed"
              >
                {isSoldOut ? 'Sold Out' : isPast ? 'Past Event' : 'Book'}
              </button>
            </div>
          );
        })}
      </section>

      {selectedEvent && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handleBook} className="bg-white p-5 rounded shadow-lg max-w-sm w-full space-y-3">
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
              className="w-full border rounded px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="px-3 py-1.5 text-sm bg-slate-200 rounded"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Confirm
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
