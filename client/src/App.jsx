import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { EventsPage } from './pages/EventsPage';
import { BookingsPage } from './pages/BookingsPage';
import { AdminPage } from './pages/AdminPage';

const parseRoleFromToken = (token) => {
  try {
    return JSON.parse(atob(token.split('.')[1])).role || 'user';
  } catch {
    return 'user';
  }
};

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [role, setRole] = useState(() => localStorage.getItem('role') || '');

  const handleAuthSuccess = (jwt) => {
    const userRole = parseRoleFromToken(jwt);
    localStorage.setItem('token', jwt);
    localStorage.setItem('role', userRole);
    setToken(jwt);
    setRole(userRole);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    setToken('');
    setRole('');
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#262B40] text-white">
        <Navbar token={token} role={role} onLogout={handleLogout} />
        <main className="max-w-5xl mx-auto px-6 py-8">
          <Routes>
            <Route path="/" element={<HomePage token={token} />} />
            <Route
              path="/login"
              element={token ? <Navigate to="/events" replace /> : <LoginPage onAuthSuccess={handleAuthSuccess} />}
            />
            <Route
              path="/register"
              element={token ? <Navigate to="/events" replace /> : <RegisterPage onAuthSuccess={handleAuthSuccess} />}
            />
            <Route path="/events" element={<EventsPage token={token} />} />
            <Route
              path="/bookings"
              element={token ? <BookingsPage /> : <Navigate to="/login" replace />}
            />
            <Route
              path="/admin"
              element={token && role === 'admin' ? <AdminPage /> : <Navigate to="/events" replace />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
