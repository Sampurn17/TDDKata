import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { apiRequest } from '../api';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

const COLLAGE = [
  'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80',
];

export function AuthPage({ initialMode = 'login', onAuthSuccess }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (mode === 'register') {
        await apiRequest('/auth/register', {
          method: 'POST',
          body: JSON.stringify(form),
        });
      }
      const { token } = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: form.email, password: form.password }),
      });
      onAuthSuccess(token);
      navigate('/events');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden flex items-center justify-center p-4">
      <div className="absolute inset-0 grid grid-cols-2 md:grid-cols-3 grid-rows-3 md:grid-rows-2 gap-0">
        {COLLAGE.map((src, idx) => (
          <img key={idx} src={src} alt="" className="w-full h-full object-cover" loading="lazy" />
        ))}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950/60 via-slate-950/50 to-slate-950/70 backdrop-blur-[1px]" />
      </div>

      <div className="relative z-10 animate-modal-enter w-full max-w-md rounded-[16px] bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-white/40 dark:border-slate-700/70 shadow-2xl p-6 space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-[#4F46E5] transition-colors"
          >
            <ArrowLeft size={15} />
            <span>Back to home</span>
          </Link>
          <span className="text-xs font-medium text-[#4F46E5]">Event Booking</span>
        </div>

        <div className="relative grid grid-cols-2 rounded-[10px] bg-slate-200/80 dark:bg-slate-800/80 p-1">
          <div
            className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-[8px] bg-white dark:bg-slate-700 shadow-md transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              mode === 'register' ? 'translate-x-full' : 'translate-x-0'
            }`}
          />
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`relative z-10 py-2 text-sm font-medium transition-colors duration-200 ${
              mode === 'login' ? 'text-[#0F172A] dark:text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`relative z-10 py-2 text-sm font-medium transition-colors duration-200 ${
              mode === 'register' ? 'text-[#0F172A] dark:text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Name</label>
              <Input
                type="text"
                placeholder="Your name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Email</label>
            <Input
              type="email"
              placeholder="you@example.com"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Password</label>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="pr-14"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2 text-xs text-slate-500 hover:text-[#0F172A] dark:hover:text-white transition-colors"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {mode === 'register' && (
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full rounded-[8px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm text-[#0F172A] dark:text-white focus:outline-none focus:border-[#4F46E5] transition-colors"
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          )}

          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

          <Button type="submit" variant="primary" className="w-full h-[44px] font-medium">
            {mode === 'login' ? 'Sign in' : 'Create account'}
          </Button>
        </form>
      </div>
    </div>
  );
}
