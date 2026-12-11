import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Dialog } from '../components/ui/Dialog';
import { Skeleton } from '../components/ui/Skeleton';
import { Toast } from '../components/ui/Toast';

export function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterTab, setFilterTab] = useState('all');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [toast, setToast] = useState('');

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/bookings/me');
      setBookings(data);
    } catch (err) {
      setToast(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    try {
      await apiRequest(`/bookings/${cancelTarget._id}/cancel`, { method: 'POST' });
      setToast('Booking cancelled and seats restored.');
      setCancelTarget(null);
      fetchBookings();
    } catch (err) {
      setToast(err.message);
    }
  };

  const filtered = bookings.filter((b) =>
    filterTab === 'all' ? true : b.status === filterTab
  );

  return (
    <div className="space-y-6">
      <Toast message={toast} onDismiss={() => setToast('')} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-medium text-[#0F172A] dark:text-white">My bookings</h1>
        <div className="flex gap-2">
          {['all', 'confirmed', 'cancelled'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilterTab(t)}
              className={`px-3 py-1.5 rounded-[6px] text-xs font-medium capitalize transition-colors ${
                filterTab === t 
                  ? 'bg-[var(--color-brand-primary)] text-white' 
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton />
          <Skeleton />
        </div>
      ) : filtered.length === 0 ? (
        <Card className="space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-300">No bookings found in this view.</p>
          <Link to="/events">
            <Button variant="primary">Explore events</Button>
          </Link>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((b) => {
            const isUpcoming = b.event && new Date(b.event.date_time) > new Date();
            const canCancel = b.status === 'confirmed' && isUpcoming;
            return (
              <Card key={b._id} className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-[#0F172A] dark:text-white">
                      {b.event?.name || '[Event deleted]'}
                    </p>
                    {b.event && <p className="text-xs text-slate-500 dark:text-slate-400">{b.event.venue}</p>}
                  </div>
                  <Badge variant={b.status === 'confirmed' ? 'success' : 'muted'}>
                    {b.status}
                  </Badge>
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-300 space-y-1">
                  <p>Booking ID: <span className="font-mono text-xs">{b._id}</span></p>
                  <p>Tickets: {b.tickets}</p>
                  <p>Total price: <span className="font-medium text-[var(--color-brand-accent)]">${b.total_price}</span></p>
                  <p>Booked: {new Date(b.booked_at).toLocaleDateString()}</p>
                  {b.event && <p>Event date: {new Date(b.event.date_time).toLocaleString()}</p>}
                </div>
                <div className="flex gap-2 pt-2">
                  {b.event && (
                    <Link to={`/events/${b.event._id}`}>
                      <Button variant="secondary">View event</Button>
                    </Link>
                  )}
                  {canCancel && (
                    <Button variant="danger" onClick={() => setCancelTarget(b)}>
                      Cancel
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="Cancel booking"
      >
        {cancelTarget && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Cancel {cancelTarget.tickets} ticket(s) for{' '}
              <span className="font-medium text-[#0F172A] dark:text-white">{cancelTarget.event?.name}</span>? Seats will be released immediately.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setCancelTarget(null)}>
                Keep booking
              </Button>
              <Button variant="danger" onClick={handleConfirmCancel}>
                Confirm cancel
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
