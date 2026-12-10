import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';

const emptyEventForm = {
  event_code: '',
  name: '',
  venue: '',
  category: '',
  date_time: '',
  ticket_price: '',
  seats_available: '',
};

export function AdminPage() {
  const [events, setEvents] = useState([]);
  const [eventForm, setEventForm] = useState(emptyEventForm);
  const [editingId, setEditingId] = useState(null);
  const [seatsToAdd, setSeatsToAdd] = useState({});
  const [statusMsg, setStatusMsg] = useState('');

  const fetchEvents = async () => {
    const data = await apiRequest('/events');
    setEvents(data);
  };

  useEffect(() => {
    fetchEvents().catch((err) => setStatusMsg(err.message));
  }, []);

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...eventForm,
        ticket_price: Number(eventForm.ticket_price),
        seats_available: Number(eventForm.seats_available),
      };
      if (editingId) {
        await apiRequest(`/events/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setStatusMsg('Event updated.');
      } else {
        await apiRequest('/events', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setStatusMsg('Event created.');
      }
      setEventForm(emptyEventForm);
      setEditingId(null);
      fetchEvents();
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  const handleEditClick = (ev) => {
    setEditingId(ev._id);
    setEventForm({
      event_code: ev.event_code,
      name: ev.name,
      venue: ev.venue,
      category: ev.category,
      date_time: new Date(ev.date_time).toISOString().slice(0, 16),
      ticket_price: ev.ticket_price,
      seats_available: ev.seats_available,
    });
  };

  const handleDeleteEvent = async (id) => {
    try {
      await apiRequest(`/events/${id}`, { method: 'DELETE' });
      setStatusMsg('Event deleted.');
      fetchEvents();
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  const handleAddSeats = async (id) => {
    const seats = Number(seatsToAdd[id]);
    if (!seats || seats < 1) return;
    try {
      await apiRequest(`/events/${id}/add-seats`, {
        method: 'POST',
        body: JSON.stringify({ seats }),
      });
      setSeatsToAdd({ ...seatsToAdd, [id]: '' });
      setStatusMsg(`Added ${seats} seat(s).`);
      fetchEvents();
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-medium text-[#0F172A]">Admin panel</h1>

      {statusMsg && (
        <div className="flex items-center justify-between p-3 rounded-[8px] bg-[#4F46E5]/10 border border-[#4F46E5]/20 text-[#4F46E5] text-sm">
          <span>{statusMsg}</span>
          <button onClick={() => setStatusMsg('')} className="text-xs underline">
            Dismiss
          </button>
        </div>
      )}

      <Card>
        <form onSubmit={handleSaveEvent} className="space-y-4">
          <h2 className="text-base font-medium text-[#0F172A]">
            {editingId ? 'Edit event' : 'Create event'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Input
              placeholder="Event Code"
              required
              value={eventForm.event_code}
              onChange={(e) => setEventForm({ ...eventForm, event_code: e.target.value })}
            />
            <Input
              placeholder="Name"
              required
              value={eventForm.name}
              onChange={(e) => setEventForm({ ...eventForm, name: e.target.value })}
            />
            <Input
              placeholder="Venue"
              required
              value={eventForm.venue}
              onChange={(e) => setEventForm({ ...eventForm, venue: e.target.value })}
            />
            <Input
              placeholder="Category"
              required
              value={eventForm.category}
              onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}
            />
            <Input
              type="datetime-local"
              required
              value={eventForm.date_time}
              onChange={(e) => setEventForm({ ...eventForm, date_time: e.target.value })}
            />
            <Input
              type="number"
              placeholder="Ticket Price"
              required
              value={eventForm.ticket_price}
              onChange={(e) => setEventForm({ ...eventForm, ticket_price: e.target.value })}
            />
            <Input
              type="number"
              placeholder="Seats Available"
              required
              value={eventForm.seats_available}
              onChange={(e) => setEventForm({ ...eventForm, seats_available: e.target.value })}
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" variant="primary">
              {editingId ? 'Update event' : 'Create event'}
            </Button>
            {editingId && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setEditingId(null);
                  setEventForm(emptyEventForm);
                }}
              >
                Cancel edit
              </Button>
            )}
          </div>
        </form>
      </Card>

      <div className="space-y-3">
        {events.map((ev) => (
          <Card key={ev._id} className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-medium text-[#0F172A]">
                {ev.name} ({ev.event_code})
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {ev.venue} · ${ev.ticket_price} · {ev.seats_available} seats
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Input
                type="number"
                min={1}
                placeholder="+Seats"
                value={seatsToAdd[ev._id] || ''}
                onChange={(e) => setSeatsToAdd({ ...seatsToAdd, [ev._id]: e.target.value })}
                className="w-24"
              />
              <Button type="button" variant="primary" onClick={() => handleAddSeats(ev._id)}>
                Add seats
              </Button>
              <Button type="button" variant="secondary" onClick={() => handleEditClick(ev)}>
                Edit
              </Button>
              <Button type="button" variant="danger" onClick={() => handleDeleteEvent(ev._id)}>
                Delete
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
