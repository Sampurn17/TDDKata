import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Dialog } from '../components/ui/Dialog';
import { Input } from '../components/ui/Input';

export function EventsPage({ token }) {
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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-medium text-white">Upcoming events</h1>
      </div>

      {statusMsg && (
        <div className="flex items-center justify-between p-3 rounded-lg bg-[#06457F] border border-[#5379AE]/30 text-[#A8C4EC] text-sm">
          <span>{statusMsg}</span>
          <button onClick={() => setStatusMsg('')} className="text-xs underline">
            Dismiss
          </button>
        </div>
      )}

      <Card className="space-y-3">
        <h2 className="text-sm font-medium text-[#A8C4EC]">Search & filter</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Input
            placeholder="Name"
            value={filters.name}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
          />
          <Input
            placeholder="Venue"
            value={filters.venue}
            onChange={(e) => setFilters({ ...filters, venue: e.target.value })}
          />
          <Input
            placeholder="Category"
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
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
          <Button type="button" variant="primary" onClick={() => fetchEvents(filters)}>
            Apply filters
          </Button>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {events.map((ev) => {
          const isPast = new Date(ev.date_time) <= new Date();
          const isSoldOut = ev.seats_available < 1;
          const disabled = isPast || isSoldOut || !token;

          return (
            <Card key={ev._id} className="flex flex-col justify-between space-y-4">
              <div className="flex justify-between items-start gap-3">
                <div>
                  <h3 className="text-lg font-medium text-white">{ev.name}</h3>
                  <p className="text-xs text-[#A8C4EC]/80 mt-1">
                    {ev.event_code} · {ev.category} · {ev.venue}
                  </p>
                </div>
                <Badge>${ev.ticket_price}</Badge>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[#5379AE]/20">
                <p className="text-xs text-[#A8C4EC]">
                  {new Date(ev.date_time).toLocaleString()} · {ev.seats_available} seats left
                </p>
                <Button
                  type="button"
                  variant="primary"
                  disabled={disabled}
                  onClick={() => {
                    setSelectedEvent(ev);
                    setTickets(1);
                  }}
                >
                  {isSoldOut ? 'Sold Out' : isPast ? 'Past Event' : 'Book'}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      <Dialog
        open={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent ? `Book ${selectedEvent.name}` : 'Book'}
      >
        {selectedEvent && (
          <form onSubmit={handleBook} className="space-y-4">
            <p className="text-sm text-[#A8C4EC]">
              ${selectedEvent.ticket_price} per ticket · {selectedEvent.seats_available} available
            </p>
            <Input
              type="number"
              min={1}
              max={selectedEvent.seats_available}
              value={tickets}
              onChange={(e) => setTickets(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setSelectedEvent(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Confirm
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </div>
  );
}
