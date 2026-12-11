import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

function decodeToken(token) {
  try {
    const payload = token.split('.')[1];
    // Handle base64url decoding
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decoded);
  } catch {
    return {};
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');
  const justLoggedOutRef = useRef(false);
  const navigate = useNavigate();

  const payload = token ? decodeToken(token) : {};
  const role = payload.role || '';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  const handleToggleDark = useCallback(() => {
    const next = !dark;
    localStorage.setItem('theme', next ? 'dark' : 'light');
    setDark(next);
  }, [dark]);

  const login = useCallback((jwt) => {
    justLoggedOutRef.current = false;
    localStorage.setItem('token', jwt);
    setToken(jwt);
  }, []);

  const logout = useCallback(() => {
    justLoggedOutRef.current = true;
    localStorage.removeItem('token');
    setToken('');
    navigate('/', { replace: true });
  }, [navigate]);

  return (
    <AuthContext.Provider value={{ token, role, dark, onToggleDark: handleToggleDark, login, logout, justLoggedOutRef }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
