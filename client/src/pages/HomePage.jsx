import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Moon, Sun, Ticket } from 'lucide-react';
import { apiRequest } from '../api';
import { useAuth } from '../contexts/AuthContext';
import { TicketStub } from '../components/TicketStub';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

const DEFAULT_HERO_IMG =
  'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=900&q=80';

export function HomePage() {
  const { token, dark, onToggleDark } = useAuth();
  const [events, setEvents] = useState([]);

  useEffect(() => {
    if (token) {
      apiRequest('/events')
        .then(setEvents)
        .catch(() => {});
    }
  }, [token]);

  const featured = events[0];

  return (
    <div className={`min-h-screen flex flex-col ${dark ? 'bg-[var(--color-navy-bg)] text-white' : 'bg-[var(--color-cream-bg)] text-[var(--color-navy-dark)]'}`}>
      <header className={`sticky top-0 z-40 backdrop-blur border-b ${dark ? 'bg-[var(--color-navy-bg)]/90 border-slate-800' : 'bg-white/90 border-slate-200'}`}>
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 text-base font-medium">
            <Ticket size={20} className="text-[var(--color-brand-primary)]" />
            <span>TDD Kata: Event ticket booking system</span>
          </Link>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onToggleDark}
              aria-label="Toggle theme"
              className={`p-2 rounded-[8px] border ${dark ? 'border-slate-700 text-slate-200 hover:bg-slate-800' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            {token ? (
              <Link to="/events">
                <Button variant="brand">Explore events</Button>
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
        {!token && (
          <section className="grid md:grid-cols-12 gap-10 items-center">
            <div className="md:col-span-7 space-y-6">
              <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-[var(--color-navy-dark)] dark:text-white leading-tight">
                Reserve seats for upcoming live events
              </h1>
              <p className={`text-base max-w-xl leading-relaxed ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
                Browse concerts, conferences, and workshops with real-time seat counts, instant booking confirmation, and self-service cancellation before doors open.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link to="/events">
                  <Button variant="primary" className="h-[46px] px-6">
                    Explore events
                  </Button>
                </Link>
                <Link to="/login">
                  <Button variant="secondary" className="h-[46px] px-6">
                    Sign in
                  </Button>
                </Link>
              </div>
            </div>

            <div className="md:col-span-5">
              <TicketStub
                code={featured ? featured.event_code : 'EVT-LIVE'}
                category={featured ? featured.category : 'Live Event'}
                title={featured ? featured.name : 'Upcoming Event Pass'}
                subtitle={featured ? featured.venue : 'Main Auditorium'}
                meta={featured ? new Date(featured.date_time).toLocaleString() : 'Schedule available in Events'}
                image={featured?.image || DEFAULT_HERO_IMG}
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
        )}

        {token && (
          <section className="space-y-8">
            <div className="text-center space-y-3">
              <h1 className={`text-3xl md:text-4xl font-medium ${dark ? 'text-white' : 'text-[var(--color-navy-dark)]'}`}>
                Find your next experience
              </h1>
              <p className={`text-base max-w-2xl mx-auto ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
                You're signed in and ready to book. Browse upcoming events, manage your bookings, or explore new categories.
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-4 max-w-4xl mx-auto">
              <Link to="/events">
                <Card className="text-center hover:shadow-lg transition-shadow cursor-pointer">
                  <div className="space-y-2">
                    <div className="w-12 h-12 mx-auto rounded-full bg-[var(--color-brand-primary)]/10 dark:bg-[var(--color-brand-primary)]/20 flex items-center justify-center">
                      <Ticket size={24} className="text-[var(--color-brand-primary)]" />
                    </div>
                    <h3 className={`text-base font-medium ${dark ? 'text-white' : 'text-[var(--color-navy-dark)]'}`}>
                      Browse Events
                    </h3>
                    <p className={`text-sm ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
                      Discover concerts, workshops, and conferences
                    </p>
                  </div>
                </Card>
              </Link>

              <Link to="/bookings">
                <Card className="text-center hover:shadow-lg transition-shadow cursor-pointer">
                  <div className="space-y-2">
                    <div className="w-12 h-12 mx-auto rounded-full bg-[var(--color-brand-accent)]/10 dark:bg-[var(--color-brand-accent)]/20 flex items-center justify-center">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[var(--color-brand-accent)]">
                        <path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V8Z" />
                      </svg>
                    </div>
                    <h3 className={`text-base font-medium ${dark ? 'text-white' : 'text-[var(--color-navy-dark)]'}`}>
                      My Bookings
                    </h3>
                    <p className={`text-sm ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
                      View and manage your ticket reservations
                    </p>
                  </div>
                </Card>
              </Link>

              <Link to="/profile">
                <Card className="text-center hover:shadow-lg transition-shadow cursor-pointer">
                  <div className="space-y-2">
                    <div className="w-12 h-12 mx-auto rounded-full bg-slate-500/10 dark:bg-slate-500/20 flex items-center justify-center">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-slate-600 dark:text-slate-300">
                        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                    </div>
                    <h3 className={`text-base font-medium ${dark ? 'text-white' : 'text-[var(--color-navy-dark)]'}`}>
                      My Profile
                    </h3>
                    <p className={`text-sm ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
                      View saved events and account details
                    </p>
                  </div>
                </Card>
              </Link>
            </div>
          </section>
        )}

        <section id="about" className="space-y-6">
          <div className="max-w-2xl space-y-2">
            <h2 className={`text-2xl font-medium ${dark ? 'text-white' : 'text-[var(--color-navy-dark)]'}`}>About the platform</h2>
            <p className={`text-sm ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
              Built with strict Test-Driven Development and atomic seat-inventory updates so every reservation and cancellation stays accurate.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <h3 className={`text-base font-medium mb-2 ${dark ? 'text-white' : 'text-[var(--color-navy-dark)]'}`}>Live seat inventory</h3>
              <p className={`text-sm ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
                Seat counts update atomically on every booking and cancellation so you never overbook.
              </p>
            </Card>
            <Card>
              <h3 className={`text-base font-medium mb-2 ${dark ? 'text-white' : 'text-[var(--color-navy-dark)]'}`}>Multi-criteria search</h3>
              <p className={`text-sm ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
                Filter events by name, venue, category, date window, and ticket price range.
              </p>
            </Card>
            <Card>
              <h3 className={`text-base font-medium mb-2 ${dark ? 'text-white' : 'text-[var(--color-navy-dark)]'}`}>Flexible cancellation</h3>
              <p className={`text-sm ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
                Cancel confirmed bookings anytime before the event start time to release seats back.
              </p>
            </Card>
          </div>
        </section>
      </main>

      <footer className={`border-t ${dark ? 'bg-[var(--color-navy-bg)] border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className={`max-w-6xl mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
          <span>TDD Kata: Event ticket booking system</span>
          <div className="flex gap-4">
            <Link to="/events" className={dark ? 'hover:text-white' : 'hover:text-[var(--color-navy-dark)]'}>Events</Link>
            <Link to="/login" className={dark ? 'hover:text-white' : 'hover:text-[var(--color-navy-dark)]'}>Sign in</Link>
            <Link to="/register" className={dark ? 'hover:text-white' : 'hover:text-[var(--color-navy-dark)]'}>Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
