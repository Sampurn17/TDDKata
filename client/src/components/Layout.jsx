import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Sidebar } from './Sidebar';
import { UserProfileDropdown } from './UserProfileDropdown';

export function Layout() {
  const { token } = useAuth();
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  const handleToggleDark = () => {
    const next = !dark;
    localStorage.setItem('theme', next ? 'dark' : 'light');
    setDark(next);
  };

  return (
    <div className={`min-h-screen ${dark ? 'dark bg-[var(--color-navy-bg)]' : 'bg-[var(--color-cream-bg)]'}`}>
      {/* Mobile header with hamburger, profile, theme */}
      <header className={`md:hidden sticky top-0 z-40 h-14 flex items-center justify-between px-4 border-b ${
        dark ? 'bg-[var(--color-navy-bg)] border-[var(--color-navy-border)]/20' : 'bg-white border-[var(--color-navy-border)]/10'
      }`}>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className={`px-3 py-1.5 rounded-[8px] text-sm border ${
            dark 
              ? 'border-[var(--color-navy-border)]/20 text-white' 
              : 'border-[var(--color-navy-border)]/10 text-[var(--color-navy-dark)]'
          }`}
        >
          {mobileMenuOpen ? 'Close' : 'Menu'}
        </button>
        <div className="flex items-center gap-2">
          {token && <UserProfileDropdown />}
          <button
            type="button"
            onClick={handleToggleDark}
            aria-label="Toggle theme"
            className={`p-2 rounded-[8px] border transition-colors ${
              dark 
                ? 'border-[var(--color-navy-border)]/20 text-[var(--color-navy-muted)] hover:bg-[var(--color-navy-card)]' 
                : 'border-[var(--color-navy-border)]/10 text-slate-600 hover:bg-[var(--color-cream-card)]'
            }`}
          >
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </header>

      <div className="md:flex">
        <Sidebar dark={dark} onToggleDark={handleToggleDark} mobileOpen={mobileMenuOpen} onMobileClose={() => setMobileMenuOpen(false)} />
        <div className="flex-1 flex flex-col">
          {token && (
            <header className={`hidden md:flex sticky top-0 z-30 h-14 items-center justify-end px-6 gap-3 border-b ${
              dark ? 'bg-[var(--color-navy-bg)] border-[var(--color-navy-border)]/20' : 'bg-white border-[var(--color-navy-border)]/10'
            }`}>
              <UserProfileDropdown />
              <button
                type="button"
                onClick={handleToggleDark}
                aria-label="Toggle theme"
                className={`p-2 rounded-[8px] border transition-colors ${
                  dark 
                    ? 'border-[var(--color-navy-border)]/20 text-[var(--color-navy-muted)] hover:bg-[var(--color-navy-card)]' 
                    : 'border-[var(--color-navy-border)]/10 text-slate-600 hover:bg-[var(--color-cream-card)]'
                }`}
              >
                {dark ? <Sun size={16} /> : <Moon size={16} />}
              </button>
            </header>
          )}
          <main className={`flex-1 max-w-5xl mx-auto px-6 py-8 w-full ${dark ? 'text-white' : 'text-[var(--color-navy-dark)]'}`}>
            <Outlet context={{ dark, onToggleDark: handleToggleDark }} />
          </main>
        </div>
      </div>
    </div>
  );
}
