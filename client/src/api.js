const API_BASE = import.meta.env.VITE_API_URL || 'https://tddkata.onrender.com/api';

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  
  if (res.status === 401) {
    // Only treat as expired session if a token exists and not a login/register attempt
    if (token && !path.startsWith('/auth/login') && !path.startsWith('/auth/register')) {
      localStorage.removeItem('token');
      window.location.href = '/login';
      throw new Error('Session expired');
    }
  }
  
  if (!res.ok) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
}
