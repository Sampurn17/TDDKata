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
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="text-base font-medium text-[#0F172A]">
            TDD Kata: Event ticket booking system
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/events">
              <Button variant="ghost">Explore events</Button>
            </Link>
            {token ? (
              <Link to="/bookings">
                <Button variant="brand">My bookings</Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="secondary">Sign in</Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary">Register</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto px-6 py-12 space-y-20 w-full">
        <section className="grid md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-7 space-y-6">
            <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-[#0F172A] leading-tight">
              Reserve seats for upcoming live events
            </h1>
            <p className="text-base text-slate-600 max-w-xl leading-relaxed">
              Browse concerts, conferences, and workshops with real-time seat counts, instant booking confirmation, and self-service cancellation before doors open.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link to="/events">
                <Button variant="primary" className="h-[46px] px-6">
                  Explore events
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
              image={featured?.image}
              price={featured ? `$${featured.ticket_price}` : '$25'}
              seatsAvailable={featured ? featured.seats_available : 48}
              maxSeats={100}
              action={
                <Link to={featured ? `/events/${featured._id}` : '/events'}>
                  <Button variant="brand">View event</Button>
                </Link>
              }
            />
          </div>
        </section>

        <section id="about" className="space-y-6">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl font-medium text-[#0F172A]">About the platform</h2>
            <p className="text-sm text-slate-600">
              Built with strict Test-Driven Development and atomic seat-inventory updates so every reservation and cancellation stays accurate.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <h3 className="text-base font-medium text-[#0F172A] mb-2">Live seat inventory</h3>
              <p className="text-sm text-slate-600">
                Seat counts update atomically on every booking and cancellation so you never overbook.
              </p>
            </Card>
            <Card>
              <h3 className="text-base font-medium text-[#0F172A] mb-2">Multi-criteria search</h3>
              <p className="text-sm text-slate-600">
                Filter events by name, venue, category, date window, and ticket price range.
              </p>
            </Card>
            <Card>
              <h3 className="text-base font-medium text-[#0F172A] mb-2">Flexible cancellation</h3>
              <p className="text-sm text-slate-600">
                Cancel confirmed bookings anytime before the event start time to release seats back.
              </p>
            </Card>
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>TDD Kata: Event ticket booking system</span>
          <div className="flex gap-4">
            <Link to="/events" className="hover:text-[#0F172A]">Events</Link>
            <Link to="/login" className="hover:text-[#0F172A]">Sign in</Link>
            <Link to="/register" className="hover:text-[#0F172A]">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
