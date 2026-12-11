import { Link, NavLink } from 'react-router-dom';
import { Ticket } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';

const Icon = ({ d }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export function Sidebar({ dark, mobileOpen, onMobileClose }) {
  const { token, role } = useAuth();

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2 rounded-[8px] text-sm font-medium transition-colors duration-150 ${
      isActive
        ? 'bg-[var(--color-brand-primary)] text-white shadow-sm'
        : 'text-slate-600 dark:text-[var(--color-navy-muted)] hover:bg-[var(--color-cream-card)] dark:hover:bg-[var(--color-navy-card)] hover:text-[var(--color-navy-dark)] dark:hover:text-white'
    }`;

  const navContent = (
    <div className="flex flex-col h-full justify-between p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <Link to="/" className="flex items-center gap-2 text-base font-medium text-[var(--color-navy-dark)] dark:text-white" onClick={onMobileClose}>
            <Ticket size={18} className="text-[var(--color-brand-primary)]" />
            <span>Event Booking</span>
          </Link>
          {token && <Badge>{role}</Badge>}
        </div>

        <nav className="space-y-1">
          <NavLink to="/events" className={linkClass} onClick={onMobileClose}>
            <Icon d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
            <span>Explore Events</span>
          </NavLink>
          {token && (
            <NavLink to="/bookings" className={linkClass} onClick={onMobileClose}>
              <Icon d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V8Z" />
              <span>My Bookings</span>
            </NavLink>
          )}
          {token && role === 'admin' && (
            <>
              <NavLink to="/admin" end className={linkClass} onClick={onMobileClose}>
                <Icon d="M12 20V10M18 20V4M6 20v-4" />
                <span>Admin Dashboard</span>
              </NavLink>
              <NavLink to="/admin/events" className={linkClass} onClick={onMobileClose}>
                <Icon d="M4 6h16M4 12h16M4 18h10" />
                <span>Manage Events</span>
              </NavLink>
            </>
          )}
        </nav>
      </div>

      {!token && (
        <div className="pt-4 border-t border-[var(--color-navy-border)]/10 dark:border-[var(--color-navy-border)]/20">
          <Link to="/login" onClick={onMobileClose}>
            <Button variant="secondary" className="w-full">Sign in</Button>
          </Link>
        </div>
      )}
    </div>
  );

  return (
    <>
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-[var(--color-navy-bg)]/60 backdrop-blur-sm" onClick={onMobileClose}>
          <aside className="w-64 h-full bg-white dark:bg-[var(--color-navy-bg)] border-r border-[var(--color-navy-border)]/10 dark:border-[var(--color-navy-border)]/20" onClick={(e) => e.stopPropagation()}>
            {navContent}
          </aside>
        </div>
      )}

      <aside className="hidden md:block w-64 shrink-0 bg-white dark:bg-[var(--color-navy-bg)] border-r border-[var(--color-navy-border)]/10 dark:border-[var(--color-navy-border)]/20 min-h-screen sticky top-0 h-screen">
        {navContent}
      </aside>
    </>
  );
}
