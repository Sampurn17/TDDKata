import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Moon, Sun, Ticket } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';

const Icon = ({ d }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export function Sidebar({ dark, onToggleDark }) {
  const { token, role } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2 rounded-[8px] text-sm font-medium transition-colors duration-150 ${
      isActive
        ? 'bg-[#0474C4] text-white shadow-sm'
        : 'text-slate-600 dark:text-[#A8C4EC] hover:bg-[#EBFDD4] dark:hover:bg-[#2C444C] hover:text-[#0F172A] dark:hover:text-white'
    }`;

  const navContent = (
    <div className="flex flex-col h-full justify-between p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <Link to="/" className="flex items-center gap-2 text-base font-medium text-[#0F172A] dark:text-white" onClick={() => setMobileOpen(false)}>
            <Ticket size={18} className="text-[#0474C4]" />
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
            className="w-full flex items-center justify-between px-3 py-2 rounded-[8px] text-sm font-medium text-slate-600 dark:text-[#A8C4EC] hover:bg-[#EBFDD4] dark:hover:bg-[#2C444C] transition-colors duration-150"
          >
            <span className="flex items-center gap-3">
              <Icon d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" />
              <span>Notifications</span>
            </span>
            <Badge>1</Badge>
          </button>
          {notifOpen && (
            <div className="mt-2 rounded-[8px] bg-[#EBFDD4] dark:bg-[#2C444C] border border-[#5379AE]/10 dark:border-[#5379AE]/20 p-3 text-xs text-slate-600 dark:text-[#A8C4EC]">
              Real-time seat availability is active for all upcoming events.
            </div>
          )}
        </div>
      </div>

      {!token && (
        <div className="pt-4 border-t border-[#5379AE]/10 dark:border-[#5379AE]/20">
          <Link to="/login" onClick={() => setMobileOpen(false)}>
            <Button variant="secondary" className="w-full">Sign in</Button>
          </Link>
        </div>
      )}
    </div>
  );

  return (
    <>
      <div className="md:hidden sticky top-0 z-40 flex items-center justify-between px-4 h-14 bg-white dark:bg-[#262B40] border-b border-[#5379AE]/10 dark:border-[#5379AE]/20">
        <Link to="/" className="text-base font-medium text-[#0F172A] dark:text-white">
          Event Booking
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="px-3 py-1.5 rounded-[8px] text-sm text-[#0F172A] dark:text-white border border-[#5379AE]/10 dark:border-[#5379AE]/20"
        >
          {mobileOpen ? 'Close' : 'Menu'}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-[#262B40]/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)}>
          <aside className="w-64 h-full bg-white dark:bg-[#262B40] border-r border-[#5379AE]/10 dark:border-[#5379AE]/20" onClick={(e) => e.stopPropagation()}>
            {navContent}
          </aside>
        </div>
      )}

      <aside className="hidden md:block w-64 shrink-0 bg-white dark:bg-[#262B40] border-r border-[#5379AE]/10 dark:border-[#5379AE]/20 min-h-screen sticky top-0 h-screen">
        {navContent}
      </aside>
    </>
  );
}
