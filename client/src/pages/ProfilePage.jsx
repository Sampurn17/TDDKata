import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { Skeleton } from '../components/ui/Skeleton';

export function ProfilePage() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/auth/me')
      .then(setUser)
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return (
      <Card>
        <p className="text-sm text-red-300">{error}</p>
      </Card>
    );
  }

  if (!user) {
    return <Skeleton />;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-medium text-white">Profile</h1>
      <Card className="space-y-3 max-w-md">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-white">{user.name}</h2>
          <Badge>{user.role}</Badge>
        </div>
        <p className="text-sm text-[#A8C4EC]">{user.email}</p>
        <p className="text-xs text-[#A8C4EC]/80">
          Saved events in wishlist: {Array.isArray(user.wishlist) ? user.wishlist.length : 0}
        </p>
      </Card>
    </div>
  );
}
