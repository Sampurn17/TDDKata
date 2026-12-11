import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { NotAuthorizedPage } from '../pages/NotAuthorizedPage';

export function ProtectedRoute({ children, adminOnly = false }) {
  const { token, role, justLoggedOutRef } = useAuth();
  const location = useLocation();

  if (!token) {
    if (justLoggedOutRef.current) {
      return <Navigate to="/" replace />;
    }
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (adminOnly && role !== 'admin') {
    return <NotAuthorizedPage />;
  }

  return children;
}
