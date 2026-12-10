import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import { TicketStub } from '../components/TicketStub';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Skeleton } from '../components/ui/Skeleton';
import { Toast } from '../components/ui/Toast';

const CATEGORIES = ['All', 'Music', 'Conference', 'Workshop', 'Sports', 'Theatre'];

export function EventsPage({ token }) {
  const [events, setEvents] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    name: '',
    venue: '',
    category: 'All',
    startDate: '',
    endDate: '',
    minPrice: '',
    maxPrice: '',
    sort: 'upcoming',
  });
  const [toast, setToast] = useState('');

  const fetchEvents = async (activeFilters = filters) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(activeFilters).forEach(([k, v]) => {
        if (v !== '' && !(k === 'category' && v === 'All')) {
          params.set(k, v);
        }
      });
      const query = params.toString();
      const data = await apiRequest(query ? `/events/search?${query}` : '/events');
      setEvents(data);
    } catch (err) {
      setToast(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
    if (token) {
      apiRequest('/auth/me')
        .then((u) => setWishlist(u.wishlist || []))
        .catch(() => {});
    }
  }, [token]);

  const handleToggleWishlist = async (eventId) => {
    if (!token) {
      setToast('Sign in to save events to your wishlist.');
      return;
    }
    try {
      const res = await apiRequest(`/users/wishlist/${eventId}`, { method: 'POST' });
      setWishlist(res.wishlist || []);
    } catch (err) {
      setToast(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <Toast message={toast} onDismiss={() => setToast('')} />
      <h1 className="text-2xl font-medium text-[#0F172A] dark:text-white">Explore events</h1>

      <Card className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                const next = { ...filters, category: cat };
                setFilters(next);
                fetchEvents(next);
              }}
              className={`px-3 py-1.5 rounded-[6px] text-xs font-medium transition-colors duration-150 ${
                filters.category === cat
                  ? 'bg-[#4F46E5] text-white'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Input
            placeholder="Search name"
            value={filters.name}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
          />
          <Input
            placeholder="Venue"
            value={filters.venue}
            onChange={(e) => setFilters({ ...filters, venue: e.target.value })}
          />
          <Input
            type="date"
            aria-label="Start Date"
            value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
          />
          <Input
            type="date"
            aria-label="End Date"
            value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
          />
          <Input
            type="number"
            placeholder="Min Price"
            value={filters.minPrice}
            onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
          />
          <Input
            type="number"
            placeholder="Max Price"
            value={filters.maxPrice}
            onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
          />
          <select
            value={filters.sort}
            onChange={(e) => {
              const next = { ...filters, sort: e.target.value };
              setFilters(next);
              fetchEvents(next);
            }}
            className="w-full rounded-[8px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm text-[#0F172A] dark:text-white focus:outline-none focus:border-[#4F46E5] transition-colors"
          >
            <option value="upcoming">Upcoming</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
          <Button type="button" variant="brand" onClick={() => fetchEvents(filters)}>
            Apply filters
          </Button>
        </div>
      </Card>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton />
          <Skeleton />
        </div>
      ) : events.length === 0 ? (
        <Card>
          <p className="text-sm text-slate-600 dark:text-slate-300">No events match your current filters.</p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {events.map((ev) => {
            const isPast = new Date(ev.date_time) <= new Date();
            const isSoldOut = ev.seats_available < 1;

            return (
              <TicketStub
                key={ev._id}
                code={ev.event_code}
                category={ev.category}
                title={ev.name}
                subtitle={ev.venue}
                meta={new Date(ev.date_time).toLocaleString()}
                image={ev.image}
                price={`$${ev.ticket_price}`}
                seatsAvailable={ev.seats_available}
                maxSeats={Math.max(ev.seats_available, 100)}
                wishlisted={wishlist.includes(ev._id)}
                onToggleWishlist={() => handleToggleWishlist(ev._id)}
                action={
                  <Link to={`/events/${ev._id}`}>
                    <Button variant={isSoldOut || isPast ? 'secondary' : 'primary'} disabled={isSoldOut || isPast}>
                      {isSoldOut ? 'Sold out' : isPast ? 'Past event' : 'Book tickets'}
                    </Button>
                  </Link>
                }
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
