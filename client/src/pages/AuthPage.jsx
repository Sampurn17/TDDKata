import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { apiRequest } from '../api';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

const COLLAGE = [
  'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=600&q=80',
];

export function AuthPage({ initialMode = 'login' }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validatePassword = (password) => password.length >= 8;

  const handleValidate = () => {
    const newErrors = {};
    if (!validateEmail(form.email)) newErrors.email = 'Invalid email format';
    if (!validatePassword(form.password)) newErrors.password = 'Password must be at least 8 characters';
    if (mode === 'register' && !form.name.trim()) newErrors.name = 'Name is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!handleValidate()) return;

    setLoading(true);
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
      login(token);
      const from = location.state?.from?.pathname || '/events';
      navigate(from, { replace: true });
    } catch (err) {
      setErrors({ form: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden flex items-center justify-center p-4 bg-slate-950">
      <div className="absolute inset-0 grid grid-cols-2 md:grid-cols-3 grid-rows-3 md:grid-rows-2 gap-0">
        {COLLAGE.map((src, idx) => (
          <img key={idx} src={src} alt="" className="w-full h-full object-cover" loading="lazy" />
        ))}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950/60 via-slate-950/50 to-slate-950/70 backdrop-blur-[2px]" />
      </div>

      <div className="relative z-10 animate-modal-enter w-full max-w-md rounded-[16px] bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-white/50 dark:border-slate-700/70 shadow-2xl p-6 space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-[var(--color-brand-primary)] transition-colors"
          >
            <ArrowLeft size={15} />
            <span>Back to home</span>
          </Link>
          <span className="text-xs font-medium text-[var(--color-brand-primary)]">Event Booking</span>
        </div>

        <div className="relative grid grid-cols-2 rounded-[10px] bg-slate-200/80 dark:bg-slate-800/80 p-1" role="tablist">
          <div
            className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-[8px] bg-white dark:bg-slate-700 shadow-md transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              mode === 'register' ? 'translate-x-full' : 'translate-x-0'
            }`}
          />
          <button
            type="button"
            role="tab"
            onClick={() => {
              setMode('login');
              setErrors({});
            }}
            className={`relative z-10 py-2 text-sm font-medium transition-colors duration-200 ${
              mode === 'login' ? 'text-[var(--color-navy-dark)] dark:text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            onClick={() => {
              setMode('register');
              setErrors({});
            }}
            className={`relative z-10 py-2 text-sm font-medium transition-colors duration-200 ${
              mode === 'register' ? 'text-[var(--color-navy-dark)] dark:text-white' : 'text-slate-600 dark:text-slate-400'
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
                disabled={loading}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={errors.name ? 'border-red-500' : ''}
              />
              {errors.name && <p className="text-xs text-red-600 dark:text-red-400">{errors.name}</p>}
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Email</label>
            <Input
              type="email"
              placeholder="you@example.com"
              required
              disabled={loading}
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={errors.email ? 'border-red-500' : ''}
            />
            {errors.email && <p className="text-xs text-red-600 dark:text-red-400">{errors.email}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Password</label>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter password"
                required
                disabled={loading}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className={`pr-14 ${errors.password ? 'border-red-500' : ''}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
                className="absolute right-3 top-2 text-xs text-slate-500 hover:text-[var(--color-navy-dark)] dark:hover:text-white transition-colors disabled:opacity-50"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {errors.password && <p className="text-xs text-red-600 dark:text-red-400">{errors.password}</p>}
            {mode === 'register' && !errors.password && (
              <p className="text-xs text-slate-500 dark:text-slate-400">At least 8 characters</p>
            )}
          </div>

          {errors.form && <p className="text-sm text-red-600 dark:text-red-400">{errors.form}</p>}

          <Button 
            type="submit" 
            variant="primary" 
            className="w-full h-[44px] font-medium disabled:opacity-50"
            disabled={loading}
          >
            {loading ? 'Loading...' : (mode === 'login' ? 'Sign in' : 'Create account')}
          </Button>
        </form>
      </div>
    </div>
  );
}
