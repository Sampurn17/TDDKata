import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../api';
import { useAuth } from '../contexts/AuthContext';
import { TicketStub } from '../components/TicketStub';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Skeleton } from '../components/ui/Skeleton';
import { Toast } from '../components/ui/Toast';

const CATEGORIES = ['All', 'Music', 'Conference', 'Workshop', 'Sports', 'Theatre'];

export function EventsPage() {
  const { token } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [events, setEvents] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    name: searchParams.get('name') || '',
    venue: searchParams.get('venue') || '',
    category: searchParams.get('category') || 'All',
    startDate: searchParams.get('startDate') || '',
    endDate: searchParams.get('endDate') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    sort: searchParams.get('sort') || 'upcoming',
  });
  const [toast, setToast] = useState('');

  const fetchEvents = async (activeFilters = filters) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(activeFilters).forEach(([k, v]) => {
        if (v !== '' && !(k === 'category' && v === 'All')) {
          if (k === 'endDate' && v) {
            const endOfDay = new Date(v);
            endOfDay.setHours(23, 59, 59, 999);
            params.set(k, endOfDay.toISOString());
          } else {
            params.set(k, v);
          }
        }
      });
      setSearchParams(params);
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
    const timer = setTimeout(() => {
      fetchEvents(filters);
    }, 300);
    return () => clearTimeout(timer);
  }, [filters]);

  useEffect(() => {
    if (token) {
      apiRequest('/auth/me')
        .then((u) => setWishlist((u.wishlist || []).map((w) => w._id)))
        .catch(() => {});
    }
  }, [token]);

  const clearFilters = () => {
    const cleared = {
      name: '',
      venue: '',
      category: 'All',
      startDate: '',
      endDate: '',
      minPrice: '',
      maxPrice: '',
      sort: 'upcoming',
    };
    setFilters(cleared);
  };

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
        <div className="relative flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const isActive = filters.category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  const next = { ...filters, category: cat };
                  setFilters(next);
                }}
                className={`relative px-4 py-2 rounded-[6px] text-xs font-medium transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isActive
                    ? 'text-white z-10'
                    : 'text-slate-600 dark:text-[#A8C4EC] hover:bg-[#EBFDD4] dark:hover:bg-[#2C444C]/50'
                }`}
              >
                {isActive && (
                  <span className="absolute inset-0 bg-[#0474C4] rounded-[6px] shadow-sm -z-10 animate-modal-enter" />
                )}
                <span className="relative">{cat}</span>
              </button>
            );
          })}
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
            onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
            className="w-full rounded-[8px] bg-white dark:bg-[#262B40] border border-[#5379AE]/10 dark:border-[#5379AE]/20 px-3 py-2 text-sm text-[#0F172A] dark:text-white focus:outline-none focus:border-[#0474C4] transition-colors"
          >
            <option value="upcoming">Upcoming</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
          <Button type="button" variant="secondary" onClick={clearFilters}>
            Clear filters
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
