import type { RouteObject } from 'react-router-dom';
import BookingPage from '../pages/booking/booking';
import BookingProtectedRoute from '../providers/booking.provider';

const BookingRoutes: RouteObject = {
  element: <BookingProtectedRoute />,
  children: [
    {
      index: true,
      path: 'booking/:slug',
      element: <BookingPage />,
    },
  ],
};

export default BookingRoutes;
