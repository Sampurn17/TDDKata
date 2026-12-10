import { Link, NavLink } from 'react-router-dom';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';

export function Navbar({ token, role, onLogout }) {
  const navClass = ({ isActive }) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium transition duration-200 ease-out ${
      isActive ? 'bg-[#06457F] text-white' : 'text-[#A8C4EC] hover:bg-[#2C444C]/60'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#262B40]/80 backdrop-blur border-b border-[#5379AE]/20">
      <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 text-white font-medium">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-[#0474C4]">
              <path
                d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V8Z"
                stroke="currentColor"
                strokeWidth="1.75"
              />
              <path d="M9 6v12" stroke="#A8C4EC" strokeWidth="1.5" strokeDasharray="2 2" />
            </svg>
            <span>Event Booking</span>
          </Link>

          <nav className="flex items-center gap-1">
            <NavLink to="/" end className={navClass}>
              Home
            </NavLink>
            <NavLink to="/events" className={navClass}>
              Events
            </NavLink>
            {token && (
              <NavLink to="/bookings" className={navClass}>
                My Bookings
              </NavLink>
            )}
            {token && role === 'admin' && (
              <NavLink to="/admin" className={navClass}>
                Admin
              </NavLink>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {token ? (
            <>
              <Badge>{role}</Badge>
              <Button variant="secondary" onClick={onLogout}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost">Login</Button>
              </Link>
              <Link to="/register">
                <Button variant="primary">Register</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
