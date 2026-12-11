import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Sidebar } from './Sidebar';
import { UserProfileDropdown } from './UserProfileDropdown';

export function Layout() {
  const { token } = useAuth();
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  const handleToggleDark = () => {
    const next = !dark;
    localStorage.setItem('theme', next ? 'dark' : 'light');
    setDark(next);
  };

  return (
    <div className={`min-h-screen ${dark ? 'dark bg-[#262B40]' : 'bg-[#FDFBD4]'}`}>
      <div className="md:flex">
        <Sidebar dark={dark} onToggleDark={handleToggleDark} />
        <div className="flex-1 flex flex-col">
          {token && (
            <header className={`sticky top-0 z-30 h-14 flex items-center justify-end px-6 gap-3 border-b ${
              dark ? 'bg-[#262B40] border-[#5379AE]/20' : 'bg-white border-[#5379AE]/10'
            }`}>
              <UserProfileDropdown />
              <button
                type="button"
                onClick={handleToggleDark}
                aria-label="Toggle theme"
                className={`p-2 rounded-[8px] border transition-colors ${
                  dark 
                    ? 'border-[#5379AE]/20 text-[#A8C4EC] hover:bg-[#2C444C]' 
                    : 'border-[#5379AE]/10 text-slate-600 hover:bg-[#EBFDD4]'
                }`}
              >
                {dark ? <Sun size={16} /> : <Moon size={16} />}
              </button>
            </header>
          )}
          <main className={`flex-1 max-w-5xl mx-auto px-6 py-8 w-full ${dark ? 'text-white' : 'text-[#0F172A]'}`}>
            <Outlet context={{ dark, onToggleDark: handleToggleDark }} />
          </main>
        </div>
      </div>
    </div>
  );
}
