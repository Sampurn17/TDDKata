import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { LogOut, Moon, Sun } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { HomePage } from './pages/HomePage';
import { AuthPage } from './pages/AuthPage';
import { EventsPage } from './pages/EventsPage';
import { EventDetailsPage } from './pages/EventDetailsPage';
import { BookingsPage } from './pages/BookingsPage';
import { AdminPage } from './pages/AdminPage';
import { AdminEventsPage } from './pages/AdminEventsPage';
import { ProfilePage } from './pages/ProfilePage';

const parseRoleFromToken = (token) => {
  try {
    return JSON.parse(atob(token.split('.')[1])).role || 'user';
  } catch {
    return 'user';
  }
};

function AppShell({ token, role, dark, onToggleDark, onLogout, children }) {
  const navigate = useNavigate();
  
  return (
    <div className={`min-h-screen ${dark ? 'dark bg-[#0F172A]' : 'bg-[#F8FAFC]'}`}>
      <div className="md:flex">
        <Sidebar token={token} role={role} dark={dark} onToggleDark={onToggleDark} onLogout={onLogout} />
        <div className="flex-1 flex flex-col">
          {token && (
            <header className={`sticky top-0 z-30 h-14 flex items-center justify-end px-6 gap-3 border-b ${
              dark ? 'bg-[#0F172A] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <button
                type="button"
                onClick={onToggleDark}
                aria-label="Toggle theme"
                className={`p-2 rounded-[8px] border transition-colors ${
                  dark 
                    ? 'border-slate-700 text-slate-200 hover:bg-slate-800' 
                    : 'border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {dark ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  navigate('/');
                }}
                aria-label="Logout"
                className={`p-2 rounded-[8px] border transition-colors ${
                  dark
                    ? 'border-slate-700 text-slate-200 hover:bg-red-950/40 hover:text-red-400'
                    : 'border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-600'
                }`}
              >
                <LogOut size={16} />
              </button>
            </header>
          )}
          <main className={`flex-1 max-w-5xl mx-auto px-6 py-8 w-full ${dark ? 'text-white' : 'text-[#0F172A]'}`}>
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [role, setRole] = useState(() => localStorage.getItem('role') || '');
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  const handleToggleDark = () => {
    const next = !dark;
    localStorage.setItem('theme', next ? 'dark' : 'light');
    setDark(next);
  };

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
        <Route path="/" element={<HomePage token={token} dark={dark} onToggleDark={handleToggleDark} />} />
        <Route
          path="/login"
          element={token ? <Navigate to="/events" replace /> : <AuthPage initialMode="login" onAuthSuccess={handleAuthSuccess} />}
        />
        <Route
          path="/register"
          element={token ? <Navigate to="/events" replace /> : <AuthPage initialMode="register" onAuthSuccess={handleAuthSuccess} />}
        />
        <Route
          path="/events"
          element={
            token ? (
              <AppShell token={token} role={role} dark={dark} onToggleDark={handleToggleDark} onLogout={handleLogout}>
                <EventsPage token={token} />
              </AppShell>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/events/:id"
          element={
            token ? (
              <AppShell token={token} role={role} dark={dark} onToggleDark={handleToggleDark} onLogout={handleLogout}>
                <EventDetailsPage token={token} />
              </AppShell>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/bookings"
          element={
            token ? (
              <AppShell token={token} role={role} dark={dark} onToggleDark={handleToggleDark} onLogout={handleLogout}>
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
              <AppShell token={token} role={role} dark={dark} onToggleDark={handleToggleDark} onLogout={handleLogout}>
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
              <AppShell token={token} role={role} dark={dark} onToggleDark={handleToggleDark} onLogout={handleLogout}>
                <AdminPage />
              </AppShell>
            ) : (
              <Navigate to="/events" replace />
            )
          }
        />
        <Route
          path="/admin/events"
          element={
            token && role === 'admin' ? (
              <AppShell token={token} role={role} dark={dark} onToggleDark={handleToggleDark} onLogout={handleLogout}>
                <AdminEventsPage />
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
