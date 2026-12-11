import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Skeleton } from '../components/ui/Skeleton';

export function AdminPage() {
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([apiRequest('/events'), apiRequest('/bookings')])
      .then(([evList, bkList]) => {
        setEvents(evList);
        setBookings(bkList);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const totalEvents = events.length;
  const totalBookings = bookings.length;
  const availableSeats = events.reduce((sum, e) => sum + (e.seats_available || 0), 0);
  const confirmedTickets = bookings
    .filter((b) => b.status === 'confirmed')
    .reduce((sum, b) => sum + (b.tickets || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-medium text-[#0F172A] dark:text-white">Admin dashboard</h1>
        <Link to="/admin/events">
          <Button variant="primary">Manage events</Button>
        </Link>
      </div>

      {error && (
        <Card>
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </Card>
      )}

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Skeleton />
          <Skeleton />
          <Skeleton />
          <Skeleton />
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <p className="text-xs text-slate-500 dark:text-slate-400">Total events</p>
            <p className="text-2xl font-medium text-[#0F172A] dark:text-white mt-2">{totalEvents}</p>
          </Card>
          <Card>
            <p className="text-xs text-slate-500 dark:text-slate-400">Total bookings</p>
            <p className="text-2xl font-medium text-[#0F172A] dark:text-white mt-2">{totalBookings}</p>
          </Card>
          <Card>
            <p className="text-xs text-slate-500 dark:text-slate-400">Available seats</p>
            <p className="text-2xl font-medium text-[var(--color-brand-primary)] mt-2">{availableSeats}</p>
          </Card>
          <Card>
            <p className="text-xs text-slate-500 dark:text-slate-400">Confirmed tickets sold</p>
            <p className="text-2xl font-medium text-[var(--color-brand-accent)] mt-2">{confirmedTickets}</p>
          </Card>
        </div>
      )}
    </div>
  );
}
