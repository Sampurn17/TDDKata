import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { EventsPage } from './pages/EventsPage';
import { EventDetailsPage } from './pages/EventDetailsPage';
import { BookingsPage } from './pages/BookingsPage';
import { AdminPage } from './pages/AdminPage';
import { ProfilePage } from './pages/ProfilePage';

const parseRoleFromToken = (token) => {
  try {
    return JSON.parse(atob(token.split('.')[1])).role || 'user';
  } catch {
    return 'user';
  }
};

function AppShell({ token, role, onLogout, children }) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] md:flex">
      <Sidebar token={token} role={role} onLogout={onLogout} />
      <main className="flex-1 max-w-5xl mx-auto px-6 py-8 w-full">{children}</main>
    </div>
  );
}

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
        <Route
          path="/events"
          element={
            <AppShell token={token} role={role} onLogout={handleLogout}>
              <EventsPage token={token} />
            </AppShell>
          }
        />
        <Route
          path="/events/:id"
          element={
            <AppShell token={token} role={role} onLogout={handleLogout}>
              <EventDetailsPage token={token} />
            </AppShell>
          }
        />
        <Route
          path="/bookings"
          element={
            token ? (
              <AppShell token={token} role={role} onLogout={handleLogout}>
                <BookingsPage />
              </AppShell>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/profile"
          element={
            token ? (
              <AppShell token={token} role={role} onLogout={handleLogout}>
                <ProfilePage />
              </AppShell>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/admin"
          element={
            token && role === 'admin' ? (
              <AppShell token={token} role={role} onLogout={handleLogout}>
                <AdminPage />
              </AppShell>
            ) : (
              <Navigate to="/events" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
