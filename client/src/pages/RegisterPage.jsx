import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';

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
    <div className="min-h-screen grid md:grid-cols-2 bg-[#262B40]">
      <div className="relative hidden md:flex flex-col justify-between p-12 bg-[#262B40] border-r border-[#5379AE]/10">
        <Link to="/" className="text-base font-medium text-white">
          Event Booking
        </Link>
        <div className="space-y-4 max-w-md">
          <img
            src="https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1000&q=80"
            alt="Concert venue stage"
            className="w-full h-64 object-cover rounded-[14px] border border-[#5379AE]/10"
          />
          <h1 className="text-3xl font-medium text-white leading-tight">
            Create your account
          </h1>
          <p className="text-sm text-[#A8C4EC]">
            Register as a user to reserve seats or as an admin to publish and manage events.
          </p>
        </div>
        <span className="text-xs text-[#A8C4EC]/70">Real-time seat inventory</span>
      </div>

      <div className="flex items-center justify-center p-6 md:p-12 bg-[#262B40]">
        <div className="w-full max-w-md rounded-[14px] bg-[#FDFBD4] text-[#262B40] border border-[#262B40]/10 p-6 space-y-6">
          <div className="flex gap-4 border-b border-[#262B40]/10 pb-3">
            <Link to="/login" className="text-sm font-medium text-[#262B40]/60 hover:text-[#262B40]">
              Sign in
            </Link>
            <span className="text-sm font-medium text-[#262B40] border-b-2 border-[#0474C4] pb-1">
              Register
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#262B40]/80">Name</label>
              <input
                type="text"
                placeholder="Your name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-[8px] bg-white border border-[#262B40]/15 px-3 py-2 text-sm text-[#262B40] focus:outline-none focus:border-[#0474C4]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-[#262B40]/80">Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-[8px] bg-white border border-[#262B40]/15 px-3 py-2 text-sm text-[#262B40] focus:outline-none focus:border-[#0474C4]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-[#262B40]/80">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create password"
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full rounded-[8px] bg-white border border-[#262B40]/15 px-3 py-2 pr-14 text-sm text-[#262B40] focus:outline-none focus:border-[#0474C4]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2 text-xs text-[#262B40]/70 hover:text-[#262B40]"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-[#262B40]/80">Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full rounded-[8px] bg-white border border-[#262B40]/15 px-3 py-2 text-sm text-[#262B40] focus:outline-none focus:border-[#0474C4]"
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            {error && <p className="text-sm text-red-700">{error}</p>}

            <button
              type="submit"
              className="w-full h-[46px] rounded-[8px] bg-[#0474C4] text-white text-sm font-medium hover:bg-[#0474C4]/90 transition-colors duration-150"
            >
              Register
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
