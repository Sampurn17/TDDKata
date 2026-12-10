import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import { TicketStub } from '../components/TicketStub';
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
              <Button variant="primary" className="h-[46px] px-6">
                Browse events
              </Button>
            </Link>
            {!token && (
              <Link to="/login">
                <Button variant="secondary" className="h-[46px] px-6">
                  Sign in
                </Button>
              </Link>
            )}
          </div>
        </div>

        <div className="md:col-span-5">
          <TicketStub
            code={featured ? featured.event_code : 'EVT-LIVE'}
            category={featured ? featured.category : 'Live Event'}
            title={featured ? featured.name : 'Upcoming Event Pass'}
            subtitle={featured ? featured.venue : 'Main Auditorium'}
            meta={featured ? new Date(featured.date_time).toLocaleString() : 'Schedule available in Events'}
            price={featured ? `$${featured.ticket_price}` : '$25'}
            seatsAvailable={featured ? featured.seats_available : 48}
            maxSeats={100}
            action={
              <Link to="/events">
                <Button variant="secondary">View event</Button>
              </Link>
            }
          />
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
