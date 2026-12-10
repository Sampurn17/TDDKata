import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

export function HomePage({ token }) {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    apiRequest('/events')
      .then(setEvents)
      .catch(() => {});
  }, []);

  const featured = events[0];
  const totalSeats = events.reduce((sum, ev) => sum + (ev.seats_available || 0), 0);

  return (
    <div className="space-y-16 py-8">
      <section className="grid md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-7 space-y-6">
          <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-white leading-tight">
            Reserve seats for upcoming live events
          </h1>
          <p className="text-base text-[#A8C4EC] max-w-xl leading-relaxed">
            Browse concerts, conferences, and workshops with real-time seat counts, instant booking confirmation, and self-service cancellation before doors open.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/events">
              <Button variant="primary">Browse events</Button>
            </Link>
            {!token && (
              <Link to="/login">
                <Button variant="secondary">Sign in</Button>
              </Link>
            )}
          </div>
          {events.length > 0 && (
            <div className="flex gap-8 pt-4 border-t border-[#5379AE]/20 text-sm">
              <div>
                <p className="text-white font-medium text-lg">{events.length}</p>
                <p className="text-[#A8C4EC]/80">Upcoming events</p>
              </div>
              <div>
                <p className="text-white font-medium text-lg">{totalSeats}</p>
                <p className="text-[#A8C4EC]/80">Seats available</p>
              </div>
            </div>
          )}
        </div>

        <div className="md:col-span-5">
          <div className="group relative rounded-2xl bg-[#06457F] border border-[#5379AE]/30 p-6 transition duration-200 ease-out hover:-translate-y-1">
            <div className="flex items-center justify-between pb-4 border-b border-dashed border-[#5379AE]/40">
              <span className="text-xs font-medium text-[#A8C4EC]">
                {featured ? featured.event_code : 'EVT-LIVE'}
              </span>
              <span className="text-xs font-medium text-[#A8C4EC]">
                {featured ? featured.category : 'Live Event'}
              </span>
            </div>
            <div className="py-6 space-y-2">
              <h2 className="text-xl font-medium text-white">
                {featured ? featured.name : 'Upcoming Event Pass'}
              </h2>
              <p className="text-sm text-[#A8C4EC]">
                {featured ? featured.venue : 'Main Auditorium'}
              </p>
              <p className="text-xs text-[#A8C4EC]/80">
                {featured ? new Date(featured.date_time).toLocaleString() : 'Schedule available in Events'}
              </p>
            </div>
            <div className="pt-4 border-t border-dashed border-[#5379AE]/40 flex items-center justify-between">
              <span className="text-lg font-medium text-white">
                {featured ? `$${featured.ticket_price}` : '$25'}
              </span>
              <span className="text-xs text-[#A8C4EC]">
                {featured ? `${featured.seats_available} seats left` : 'Instant confirmation'}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-6">
        <Card>
          <h3 className="text-base font-medium text-white mb-2">Live seat inventory</h3>
          <p className="text-sm text-[#A8C4EC]/90">
            Seat counts update atomically on every booking and cancellation so you never overbook.
          </p>
        </Card>
        <Card>
          <h3 className="text-base font-medium text-white mb-2">Multi-criteria search</h3>
          <p className="text-sm text-[#A8C4EC]/90">
            Filter events by name, venue, category, date window, and ticket price range.
          </p>
        </Card>
        <Card>
          <h3 className="text-base font-medium text-white mb-2">Flexible cancellation</h3>
          <p className="text-sm text-[#A8C4EC]/90">
            Cancel confirmed bookings anytime before the event start time to release seats back.
          </p>
        </Card>
      </section>
    </div>
  );
}
