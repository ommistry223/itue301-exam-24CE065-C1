import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

/**
 * Protects private routes. Redirects unauthenticated users to /, and
 * redirects unauthorized roles to their default portal (/my-appointments or /doctor).
 */
function ProtectedRoute({ allowedRoles, children }) {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    const fallbackPath = role === 'doctor' ? '/doctor' : '/my-appointments';
    return <Navigate to={fallbackPath} replace />;
  }

  return children;
}

export default ProtectedRoute;
