import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../api';
import { useAuth } from '../contexts/AuthContext';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Dialog } from '../components/ui/Dialog';
import { Skeleton } from '../components/ui/Skeleton';

export function EventDetailsPage() {
  const { token } = useAuth();
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tickets, setTickets] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest(`/events/${id}`)
      .then(setEvent)
      .catch((err) => {
        setError(err.message);
        setEvent(null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleConfirmBooking = async () => {
    if (!event || submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const booking = await apiRequest(`/events/${event._id}/book`, {
        method: 'POST',
        body: JSON.stringify({ tickets }),
      });
      setConfirmation(booking);
      setModalOpen(false);
      setEvent({ ...event, seats_available: event.seats_available - tickets });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Skeleton />;
  if (!event) {
    return (
      <Card className="space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">Event not found.</p>
        <Link to="/events">
          <Button variant="secondary">Back to events</Button>
        </Link>
      </Card>
    );
  }

  const isPast = new Date(event.date_time) <= new Date();
  const isSoldOut = event.seats_available < 1;
  const total = tickets * event.ticket_price;

  if (confirmation) {
    return (
      <Card className="max-w-lg mx-auto space-y-4">
        <Badge variant="success">Booking confirmed</Badge>
        <h1 className="text-2xl font-medium text-[#0F172A] dark:text-white">{event.name}</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Booking ID: <span className="font-mono text-[#0F172A] dark:text-white">{confirmation._id}</span>
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {confirmation.tickets} ticket(s) · Total paid ${confirmation.total_price}
        </p>
        <div className="flex gap-3 pt-2">
          <Link to="/bookings">
            <Button variant="brand">View my bookings</Button>
          </Link>
          <Link to="/events">
            <Button variant="secondary">Explore more events</Button>
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Link to="/events" className="text-sm text-[var(--color-brand-primary)] hover:underline">
        Back to events
      </Link>

      <Card className="overflow-hidden p-0">
        {event.image && (
          <img src={event.image} alt={event.name} className="w-full h-64 object-cover" />
        )}
        <div className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <Badge>{event.category}</Badge>
              <h1 className="text-2xl font-medium text-[#0F172A] dark:text-white mt-2">{event.name}</h1>
            </div>
            <span className="text-2xl font-semibold text-[var(--color-brand-accent)]">${event.ticket_price}</span>
          </div>

          {event.description && <p className="text-sm text-slate-600 dark:text-slate-300">{event.description}</p>}

          <div className="grid sm:grid-cols-3 gap-4 pt-4 border-t border-slate-200 dark:border-slate-700 text-sm">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Venue</p>
              <p className="font-medium text-[#0F172A] dark:text-white">{event.venue}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Date & time</p>
              <p className="font-medium text-[#0F172A] dark:text-white">{new Date(event.date_time).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Seats available</p>
              <p className="font-medium text-[#0F172A] dark:text-white">{event.seats_available}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-600 dark:text-slate-300">Quantity</span>
              <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-[8px]">
                <button
                  type="button"
                  onClick={() => setTickets((t) => Math.max(1, t - 1))}
                  className="px-3 py-1.5 text-sm hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                  -
                </button>
                <span className="px-4 py-1.5 text-sm font-medium">{tickets}</span>
                <button
                  type="button"
                  onClick={() => setTickets((t) => Math.min(event.seats_available, t + 1))}
                  className="px-3 py-1.5 text-sm hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                  +
                </button>
              </div>
              <span className="text-sm font-medium text-[#0F172A] dark:text-white">Total: ${total}</span>
            </div>

            {token ? (
              <Button
                variant="primary"
                disabled={isPast || isSoldOut}
                onClick={() => setModalOpen(true)}
              >
                {isSoldOut ? 'Sold out' : isPast ? 'Past event' : 'Book tickets'}
              </Button>
            ) : (
              <Link to="/login">
                <Button variant="primary">Sign in to book</Button>
              </Link>
            )}
          </div>
        </div>
      </Card>

      <Dialog open={modalOpen} onClose={() => setModalOpen(false)} title="Booking summary">
        <div className="space-y-4">
          <div className="space-y-1 text-sm text-slate-600 dark:text-slate-300">
            <p className="font-medium text-[#0F172A] dark:text-white">{event.name}</p>
            <p>
              {tickets} ticket(s) × ${event.ticket_price} ={' '}
              <span className="font-semibold text-[var(--color-brand-accent)]">${total}</span>
            </p>
          </div>
          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="button" variant="primary" disabled={submitting} onClick={handleConfirmBooking}>
              {submitting ? 'Booking...' : 'Confirm booking'}
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
