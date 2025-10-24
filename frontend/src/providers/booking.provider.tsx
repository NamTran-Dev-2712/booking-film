import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../stores/auth.store';
import { Role } from '../common/constants/user.constants';

export default function BookingProtectedRoute() {
  const { user, isAuth } = useAuthStore();

  if (isAuth && user?.role !== Role.USER) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
}
