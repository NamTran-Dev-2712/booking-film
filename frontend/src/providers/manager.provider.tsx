import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/auth.store';
import { Role } from '../common/constants/user.constants';

export default function ManagerProtectedRoute() {
  const { user, isAuth } = useAuthStore();
  const location = useLocation();

  if (!isAuth) {
    return <Navigate to="/auth/login" replace state={{ from: location }} />;
  }

  if (user?.role !== Role.MANAGER) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
}
