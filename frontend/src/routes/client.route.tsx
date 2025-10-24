import type { RouteObject } from 'react-router-dom';
import ClientLayout from '../layouts/client/client.layout';
import HomePage from '../pages/public/home';
import IntroducePage from '../pages/public/introduce';
import AuthRoutes from './auth.route';
import MovieRoutes from './movie.route';
import CheckoutPage from '../pages/booking/checkout';
import CinematicRoutes from './cinematic.route';
import BookingRoutes from './booking.route';
import UserRoutes from './user.route';
import NotFound from '../components/features/public/not-found/not-found';
import ShowtimesPage from '../pages/movie/showtimes';
import TheaterRoutes from './theater.route';
import SearchPage from '../pages/public/search';
import CheckoutProtectedRoute from '../providers/checkout.provider';

const ClientRoutes: RouteObject = {
  path: '/',
  element: <ClientLayout />,
  children: [
    {
      index: true,
      element: <HomePage />,
    },
    {
      path: 'introduce',
      element: <IntroducePage />,
    },
    {
      path: 'search',
      element: <SearchPage />,
    },
    {
      element: <CheckoutProtectedRoute />,
      children: [
        {
          path: 'checkout',
          element: <CheckoutPage />,
        },
      ],
    },

    {
      path: 'showtimes',
      element: <ShowtimesPage />,
    },
    AuthRoutes,
    MovieRoutes,
    TheaterRoutes,
    CinematicRoutes,
    BookingRoutes,
    UserRoutes,
  ],
  errorElement: <NotFound />,
};

export default ClientRoutes;
