import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/auth.store';
import { Role } from '../common/constants/user.constants';
import { useBookingStore } from '../stores/booking/booking.store';

export default function CheckoutProtectedRoute() {
  const { user, isAuth } = useAuthStore();
  const location = useLocation();
  const hasData = useBookingStore(
    s => !!(s.snackBooking.length || s.ticketBooking.length || s.seatBooking.length || s.showtime)
  );
  if (!isAuth) {
    return <Navigate to="/auth/login" replace state={{ from: location }} />;
  }

  if (user?.role !== Role.USER) {
    return <Navigate to="/403" replace />;
  }

  if (!hasData) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
