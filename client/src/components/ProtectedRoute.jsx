import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { NotAuthorizedPage } from '../pages/NotAuthorizedPage';

export function ProtectedRoute({ children, adminOnly = false }) {
  const { token, role } = useAuth();
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (adminOnly && role !== 'admin') {
    return <NotAuthorizedPage />;
  }

  return children;
}
