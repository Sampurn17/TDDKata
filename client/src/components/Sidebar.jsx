import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Moon, Sun, Ticket } from 'lucide-react';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';

const Icon = ({ d }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export function Sidebar({ token, role, dark, onToggleDark, onLogout }) {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2 rounded-[8px] text-sm font-medium transition-colors duration-150 ${
      isActive
        ? 'bg-[#4F46E5] text-white'
        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#0F172A] dark:hover:text-white'
    }`;

  const navContent = (
    <div className="flex flex-col h-full justify-between p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <Link to="/" className="flex items-center gap-2 text-base font-medium text-[#0F172A] dark:text-white" onClick={() => setMobileOpen(false)}>
            <Ticket size={18} className="text-[#4F46E5]" />
            <span>Event Booking</span>
          </Link>
          {token && <Badge>{role}</Badge>}
        </div>

        <nav className="space-y-1">
          <NavLink to="/events" className={linkClass} onClick={() => setMobileOpen(false)}>
            <Icon d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
            <span>Explore Events</span>
          </NavLink>
          {token && (
            <NavLink to="/bookings" className={linkClass} onClick={() => setMobileOpen(false)}>
              <Icon d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V8Z" />
              <span>My Bookings</span>
            </NavLink>
          )}
          {token && (
            <NavLink to="/profile" className={linkClass} onClick={() => setMobileOpen(false)}>
              <Icon d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
              <span>Profile</span>
            </NavLink>
          )}
          {token && role === 'admin' && (
            <>
              <NavLink to="/admin" end className={linkClass} onClick={() => setMobileOpen(false)}>
                <Icon d="M12 20V10M18 20V4M6 20v-4" />
                <span>Admin Dashboard</span>
              </NavLink>
              <NavLink to="/admin/events" className={linkClass} onClick={() => setMobileOpen(false)}>
                <Icon d="M4 6h16M4 12h16M4 18h10" />
                <span>Manage Events</span>
              </NavLink>
            </>
          )}
        </nav>

        <div className="relative px-1">
          <button
            type="button"
            onClick={() => setNotifOpen(!notifOpen)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-[8px] text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-150"
          >
            <span className="flex items-center gap-3">
              <Icon d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" />
              <span>Notifications</span>
            </span>
            <Badge>1</Badge>
          </button>
          {notifOpen && (
            <div className="mt-2 rounded-[8px] bg-[#F8FAFC] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 text-xs text-slate-600 dark:text-slate-300">
              Real-time seat availability is active for all upcoming events.
            </div>
          )}
        </div>
      </div>

      {!token && (
        <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
          <Link to="/login" onClick={() => setMobileOpen(false)}>
            <Button variant="secondary" className="w-full">Sign in</Button>
          </Link>
        </div>
      )}
    </div>
  );

  return (
    <>
      <div className="md:hidden sticky top-0 z-40 flex items-center justify-between px-4 h-14 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <Link to="/" className="text-base font-medium text-[#0F172A] dark:text-white">
          Event Booking
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="px-3 py-1.5 rounded-[8px] text-sm text-[#0F172A] dark:text-white border border-slate-200 dark:border-slate-700"
        >
          {mobileOpen ? 'Close' : 'Menu'}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm" onClick={() => setMobileOpen(false)}>
          <aside className="w-64 h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800" onClick={(e) => e.stopPropagation()}>
            {navContent}
          </aside>
        </div>
      )}

      <aside className="hidden md:block w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 min-h-screen sticky top-0 h-screen">
        {navContent}
      </aside>
    </>
  );
}
