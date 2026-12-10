import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';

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
    <div className="py-12 flex justify-center">
      <Card className="w-full max-w-md space-y-6">
        <div>
          <h1 className="text-2xl font-medium text-white">Create account</h1>
          <p className="text-sm text-[#A8C4EC] mt-1">Register as a user or event admin.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="text"
            placeholder="Name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Input
            type="email"
            placeholder="Email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <div className="relative">
            <Input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="pr-16"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-2 text-xs text-[#A8C4EC] hover:text-white"
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="w-full rounded-lg bg-[#262B40] border border-[#5379AE]/30 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0474C4]"
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
          {error && <p className="text-sm text-red-300">{error}</p>}
          <Button type="submit" variant="primary" className="w-full">
            Register
          </Button>
        </form>

        <p className="text-sm text-[#A8C4EC]">
          Already have an account?{' '}
          <Link to="/login" className="text-white underline">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}
