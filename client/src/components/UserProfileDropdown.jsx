import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, LogOut, Ticket } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Badge } from './ui/Badge';
import { apiRequest } from '../api';

export function UserProfileDropdown() {
  const { role, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    apiRequest('/auth/me')
      .then(setUser)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const justLoggedOut = useRef(false);

  const handleLogout = () => {
    justLoggedOut.current = true;
    logout();
    setOpen(false);
    navigate('/', { replace: true });
  };

  const wishlistCount = user?.wishlist?.length || 0;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 rounded-[8px] border border-[var(--color-navy-border)]/10 dark:border-[var(--color-navy-border)]/20 bg-white dark:bg-[var(--color-navy-card)] hover:bg-[var(--color-cream-card)] dark:hover:bg-[var(--color-navy-card)]/80 transition-all duration-150"
      >
        <div className="w-7 h-7 rounded-full bg-[var(--color-brand-primary)]/10 dark:bg-[var(--color-brand-primary)]/20 flex items-center justify-center">
          <User size={16} className="text-[var(--color-brand-primary)]" />
        </div>
        <div className="hidden sm:flex flex-col items-start text-left">
          <span className="text-sm font-medium text-[var(--color-navy-dark)] dark:text-white leading-tight">
            {user?.name || 'User'}
          </span>
          <span className="text-xs text-slate-600 dark:text-[var(--color-navy-muted)]">{role}</span>
        </div>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-64 rounded-[14px] bg-white dark:bg-[var(--color-navy-card)] border border-[var(--color-navy-border)]/10 dark:border-[var(--color-navy-border)]/20 shadow-lg p-4 space-y-4 animate-modal-enter z-50">
          <div className="flex items-start gap-3 pb-3 border-b border-[var(--color-navy-border)]/10 dark:border-[var(--color-navy-border)]/20">
            <div className="w-10 h-10 rounded-full bg-[var(--color-brand-primary)]/10 dark:bg-[var(--color-brand-primary)]/20 flex items-center justify-center shrink-0">
              <User size={20} className="text-[var(--color-brand-primary)]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[var(--color-navy-dark)] dark:text-white truncate">
                {user?.name || 'User'}
              </p>
              <p className="text-xs text-slate-600 dark:text-[var(--color-navy-muted)] truncate">{user?.email || ''}</p>
              <div className="mt-2">
                <Badge variant="default">{role}</Badge>
              </div>
            </div>
          </div>

          {wishlistCount > 0 && (
            <div className="flex items-center justify-between py-2 px-3 rounded-[8px] bg-[var(--color-cream-card)] dark:bg-[var(--color-navy-bg)]">
              <div className="flex items-center gap-2">
                <Ticket size={14} className="text-[var(--color-brand-primary)]" />
                <span className="text-xs text-slate-700 dark:text-[var(--color-navy-muted)]">Saved events</span>
              </div>
              <span className="text-sm font-medium text-[var(--color-brand-primary)]">{wishlistCount}</span>
            </div>
          )}

          <div className="space-y-1">
            <Link
              to="/bookings"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-[8px] text-sm text-[var(--color-navy-dark)] dark:text-white hover:bg-[var(--color-cream-card)] dark:hover:bg-[var(--color-navy-bg)] transition-colors"
            >
              <Ticket size={16} />
              <span>My Bookings</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-[8px] text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
