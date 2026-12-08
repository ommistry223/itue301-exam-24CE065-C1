import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

/**
 * Guards private routes by authentication state and optional allowed roles.
 */
function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    const fallbackPath = user?.role === 'doctor' ? '/doctor' : '/patient';
    return <Navigate to={fallbackPath} replace />;
  }

  return children;
}

export default ProtectedRoute;
