import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Skeleton } from '../components/ui/Skeleton';

export function ProfilePage() {
  const [user, setUser] = useState(null);
  const [savedEvents, setSavedEvents] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/auth/me')
      .then(async (u) => {
        setUser(u);
        const ids = u.wishlist || [];
        if (ids.length > 0) {
          const events = await Promise.all(
            ids.map((id) => apiRequest(`/events/${id}`).catch(() => null))
          );
          setSavedEvents(events.filter(Boolean));
        }
      })
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return (
      <Card>
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      </Card>
    );
  }

  if (!user) return <Skeleton />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-medium text-[#0F172A] dark:text-white">Profile</h1>
      <Card className="space-y-2 max-w-md">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-[#0F172A] dark:text-white">{user.name}</h2>
          <Badge>{user.role}</Badge>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300">{user.email}</p>
      </Card>

      <div className="space-y-3">
        <h2 className="text-lg font-medium text-[#0F172A] dark:text-white">Saved wishlist</h2>
        {savedEvents.length === 0 ? (
          <Card>
            <p className="text-sm text-slate-600 dark:text-slate-300">No saved events yet.</p>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {savedEvents.map((ev) => (
              <Card key={ev._id} className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-medium text-[#0F172A] dark:text-white">{ev.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{ev.venue}</p>
                </div>
                <Link to={`/events/${ev._id}`}>
                  <Button variant="secondary">View</Button>
                </Link>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
