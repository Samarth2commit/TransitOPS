import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/contexts';
import { FleetProvider } from '../context/FleetContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { currentUser, role } = useAuth();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && role && !allowedRoles.includes(role)) {
    return <Navigate to="/" replace />; // Or a custom 'Unauthorized' page
  }

  return <FleetProvider key={currentUser.uid}>{children}</FleetProvider>;
}
