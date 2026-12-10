import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

export function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [statusMsg, setStatusMsg] = useState('');

  const fetchBookings = async () => {
    const data = await apiRequest('/bookings/me');
    setBookings(data);
  };

  useEffect(() => {
    fetchBookings().catch((err) => setStatusMsg(err.message));
  }, []);

  const handleCancel = async (bookingId) => {
    try {
      await apiRequest(`/bookings/${bookingId}/cancel`, { method: 'POST' });
      setStatusMsg('Booking cancelled and seats restored.');
      fetchBookings();
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-medium text-white">My bookings</h1>

      {statusMsg && (
        <div className="flex items-center justify-between p-3 rounded-lg bg-[#06457F] border border-[#5379AE]/30 text-[#A8C4EC] text-sm">
          <span>{statusMsg}</span>
          <button onClick={() => setStatusMsg('')} className="text-xs underline">
            Dismiss
          </button>
        </div>
      )}

      {bookings.length === 0 ? (
        <Card>
          <p className="text-sm text-[#A8C4EC]">No bookings yet.</p>
        </Card>
      ) : (
        <div className="grid gap-4">
          {bookings.map((b) => {
            const isUpcoming = b.event && new Date(b.event.date_time) > new Date();
            const canCancel = b.status === 'confirmed' && isUpcoming;
            return (
              <Card key={b._id} className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-medium text-white">{b.event?.name || 'Event'}</h3>
                  <p className="text-xs text-[#A8C4EC]/80 mt-1">
                    {b.event?.venue} · {b.event ? new Date(b.event.date_time).toLocaleString() : ''}
                  </p>
                  <p className="text-sm text-[#A8C4EC] mt-1">
                    {b.tickets} ticket(s) · Total ${b.total_price}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={b.status === 'confirmed' ? 'success' : 'muted'}>
                    {b.status}
                  </Badge>
                  {canCancel && (
                    <Button variant="danger" onClick={() => handleCancel(b._id)}>
                      Cancel
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
