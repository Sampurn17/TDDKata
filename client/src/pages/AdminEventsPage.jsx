import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Dialog } from '../components/ui/Dialog';
import { Input } from '../components/ui/Input';
import { Toast } from '../components/ui/Toast';

const CATEGORIES = ['Music', 'Conference', 'Workshop', 'Sports', 'Theatre'];

const emptyForm = {
  event_code: '',
  name: '',
  venue: '',
  category: '',
  date_time: '',
  ticket_price: '',
  seats_available: '',
  image: '',
  description: '',
};

export function AdminEventsPage() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('upcoming');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');

  const [seatsTarget, setSeatsTarget] = useState(null);
  const [seatsQty, setSeatsQty] = useState(10);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState('');

  const fetchEvents = async () => {
    const data = await apiRequest(`/events/search?sort=${sortBy}`);
    setEvents(data);
  };

  useEffect(() => {
    fetchEvents().catch((err) => setToast(err.message));
  }, [sortBy]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (ev) => {
    setEditingId(ev._id);
    const local = new Date(ev.date_time);
    const offset = local.getTimezoneOffset() * 60000;
    const localISOTime = new Date(local.getTime() - offset).toISOString().slice(0, 16);
    setForm({
      event_code: ev.event_code,
      name: ev.name,
      venue: ev.venue,
      category: ev.category,
      date_time: localISOTime,
      ticket_price: ev.ticket_price,
      seats_available: ev.seats_available,
      image: ev.image || '',
      description: ev.description || '',
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      const payload = {
        ...form,
        date_time: new Date(form.date_time).toISOString(),
        ticket_price: Number(form.ticket_price),
        seats_available: Number(form.seats_available),
      };
      if (editingId) {
        await apiRequest(`/events/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
        setToast('Event updated.');
      } else {
        await apiRequest('/events', { method: 'POST', body: JSON.stringify(payload) });
        setToast('Event created.');
      }
      setFormOpen(false);
      fetchEvents();
    } catch (err) {
      setFormError(err.message);
    }
  };

  const handleAddSeats = async (e) => {
    e.preventDefault();
    if (!seatsTarget) return;
    try {
      await apiRequest(`/events/${seatsTarget._id}/add-seats`, {
        method: 'POST',
        body: JSON.stringify({ seats: Number(seatsQty) }),
      });
      setToast(`Added ${seatsQty} seat(s) to ${seatsTarget.name}.`);
      setSeatsTarget(null);
      fetchEvents();
    } catch (err) {
      setToast(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/events/${deleteTarget._id}`, { method: 'DELETE' });
      setToast(`Deleted ${deleteTarget.name}.`);
      setDeleteTarget(null);
      fetchEvents();
    } catch (err) {
      setToast(err.message);
    }
  };

  const visible = events.filter((e) =>
    `${e.name} ${e.venue} ${e.event_code}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <Toast message={toast} onDismiss={() => setToast('')} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-medium text-[#0F172A] dark:text-white">Event management</h1>
        <Button variant="primary" onClick={openCreate}>
          Add event
        </Button>
      </div>

      <Card className="flex flex-wrap items-center justify-between gap-3">
        <Input
          placeholder="Search by name, venue, or code..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded-[8px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm text-[#0F172A] dark:text-white transition-colors"
        >
          <option value="upcoming">Upcoming</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </Card>

      <Card className="overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-500 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3 font-medium">Event</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Seats</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
            {visible.map((ev) => (
              <tr key={ev._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-700/40 transition-colors">
                <td className="px-4 py-3">
                  <p className="font-medium text-[#0F172A] dark:text-white">{ev.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{ev.event_code} · {ev.venue}</p>
                </td>
                <td className="px-4 py-3">
                  <Badge>{ev.category}</Badge>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                  {new Date(ev.date_time).toLocaleDateString()}
                </td>
                <td className="px-4 py-3 font-medium text-[var(--color-brand-accent)]">${ev.ticket_price}</td>
                <td className="px-4 py-3 text-slate-700 dark:text-slate-200">{ev.seats_available}</td>
                <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                  <Button variant="brand" className="px-2.5 py-1 text-xs" onClick={() => { setSeatsTarget(ev); setSeatsQty(10); }}>
                    Add seats
                  </Button>
                  <Button variant="secondary" className="px-2.5 py-1 text-xs" onClick={() => openEdit(ev)}>
                    Edit
                  </Button>
                  <Button variant="danger" className="px-2.5 py-1 text-xs" onClick={() => setDeleteTarget(ev)}>
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Dialog open={formOpen} onClose={() => setFormOpen(false)} title={editingId ? 'Edit event' : 'Add event'}>
        <form onSubmit={handleSave} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="event-code" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Event Code
              </label>
              <Input 
                id="event-code"
                placeholder="EVT-001"
                required 
                value={form.event_code} 
                onChange={(e) => setForm({ ...form, event_code: e.target.value })} 
              />
            </div>
            <div>
              <label htmlFor="category" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Category
              </label>
              <select
                id="category"
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-[8px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm text-[var(--color-navy-dark)] dark:text-white transition-colors"
              >
                <option value="">Select category</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Event Name
            </label>
            <Input 
              id="name"
              placeholder="Concert Name" 
              required 
              value={form.name} 
              onChange={(e) => setForm({ ...form, name: e.target.value })} 
            />
          </div>
          <div>
            <label htmlFor="venue" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Venue
            </label>
            <Input 
              id="venue"
              placeholder="Main Auditorium" 
              required 
              value={form.venue} 
              onChange={(e) => setForm({ ...form, venue: e.target.value })} 
            />
          </div>
          <div>
            <label htmlFor="date_time" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Date & Time
            </label>
            <Input 
              id="date_time"
              type="datetime-local" 
              required 
              value={form.date_time} 
              onChange={(e) => setForm({ ...form, date_time: e.target.value })} 
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ticket_price" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Ticket Price ($)
              </label>
              <Input 
                id="ticket_price"
                type="number" 
                placeholder="25" 
                required 
                value={form.ticket_price} 
                onChange={(e) => setForm({ ...form, ticket_price: e.target.value })} 
              />
            </div>
            <div>
              <label htmlFor="seats_available" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Seats Available
              </label>
              <Input 
                id="seats_available"
                type="number" 
                placeholder="100" 
                required 
                value={form.seats_available} 
                onChange={(e) => setForm({ ...form, seats_available: e.target.value })} 
              />
            </div>
          </div>
          <div>
            <label htmlFor="image" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Image URL
            </label>
            <Input 
              id="image"
              type="url"
              placeholder="https://example.com/image.jpg" 
              required
              value={form.image} 
              onChange={(e) => setForm({ ...form, image: e.target.value })} 
            />
          </div>
          <div>
            <label htmlFor="description" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Description (optional)
            </label>
            <Input 
              id="description"
              placeholder="Event description..." 
              value={form.description} 
              onChange={(e) => setForm({ ...form, description: e.target.value })} 
            />
          </div>
          {formError && <p className="text-sm text-red-600 dark:text-red-400">{formError}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">{editingId ? 'Save changes' : 'Create event'}</Button>
          </div>
        </form>
      </Dialog>

      <Dialog open={seatsTarget !== null} onClose={() => setSeatsTarget(null)} title="Add seats">
        {seatsTarget && (
          <form onSubmit={handleAddSeats} className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Add seats to <span className="font-medium text-[#0F172A] dark:text-white">{seatsTarget.name}</span>
            </p>
            <Input type="number" min={1} required value={seatsQty} onChange={(e) => setSeatsQty(e.target.value)} />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setSeatsTarget(null)}>Cancel</Button>
              <Button type="submit" variant="primary">Add seats</Button>
            </div>
          </form>
        )}
      </Dialog>

      <Dialog open={deleteTarget !== null} onClose={() => setDeleteTarget(null)} title="Delete event">
        {deleteTarget && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Delete <span className="font-medium text-[#0F172A] dark:text-white">{deleteTarget.name}</span>? This cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancel</Button>
              <Button variant="danger" onClick={handleDelete}>Delete</Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
