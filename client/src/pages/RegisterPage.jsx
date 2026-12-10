import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Ticket } from 'lucide-react';
import { apiRequest } from '../api';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

const COLLAGE = [
  'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=500&q=80',
];

export function RegisterPage({ onAuthSuccess }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify(form),
      });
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
    <div className="min-h-screen grid md:grid-cols-2 bg-[#F8FAFC] text-[#0F172A]">
      <div className="hidden md:flex flex-col justify-between p-10 bg-[#262B40] text-white">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-[#A8C4EC] hover:text-white">
          <ArrowLeft size={16} />
          <span>Back to home</span>
        </Link>

        <div className="space-y-6 max-w-md">
          <div className="grid grid-cols-2 gap-3">
            {COLLAGE.map((src, idx) => (
              <img
                key={idx}
                src={src}
                alt="Event highlight"
                className="w-full h-32 object-cover rounded-[10px] border border-[#5379AE]/20"
              />
            ))}
          </div>
          <h1 className="text-2xl font-medium leading-snug">
            Create your account
          </h1>
          <p className="text-sm text-[#A8C4EC]">
            Register as a user to reserve seats or as an admin to publish and manage events.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#A8C4EC]/80">
          <Ticket size={16} className="text-[#F97316]" />
          <span>TDD Kata: Event ticket booking system</span>
        </div>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-[14px] bg-white border border-slate-200 p-6 space-y-6">
          <div className="flex items-center justify-between md:hidden">
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-slate-600">
              <ArrowLeft size={14} />
              <span>Home</span>
            </Link>
          </div>

          <div className="flex gap-4 border-b border-slate-200 pb-3">
            <Link to="/login" className="text-sm font-medium text-slate-500 hover:text-[#0F172A]">
              Sign in
            </Link>
            <span className="text-sm font-medium text-[#0F172A] border-b-2 border-[#4F46E5] pb-1">
              Register
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">Name</label>
              <Input
                type="text"
                placeholder="Your name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">Email</label>
              <Input
                type="email"
                placeholder="you@example.com"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">Password</label>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create password"
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="pr-14"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2 text-xs text-slate-500 hover:text-[#0F172A]"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full rounded-[8px] bg-white border border-slate-200 px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-[#4F46E5]"
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <Button type="submit" variant="primary" className="w-full h-[44px]">
              Register
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
