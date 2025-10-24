import type { RouteObject } from 'react-router-dom';
import { Navigate } from 'react-router-dom';
import AdminLayout from '../layouts/admin/admin.layout';
import UserPage from '../pages/admin/user/user';
import CinemaPage from '../pages/admin/cinema/cinema';
import MoviePage from '../pages/admin/movie/movie';
import SnackPage from '../pages/admin/snack/snack';
import ActorPage from '../pages/admin/participant/actor/actor';
import CategoryPage from '../pages/admin/category/category';
import ManufacturerPage from '../pages/admin/manufacturer/manufacturer';
import NotFound from '../components/features/public/not-found/not-found';
import ActorCreatePage from '../pages/admin/participant/actor/actor.create';
import DirectorPage from '../pages/admin/participant/dicrector/director';
import DirectorCreatePage from '../pages/admin/participant/dicrector/director.create';
import MovieCreatePage from '../pages/admin/movie/movie.create';
import DirectorUpdatePage from '../pages/admin/participant/dicrector/director.update';
import ActorUpdatePage from '../pages/admin/participant/actor/actor.update';
import MovieUpdatePage from '../pages/admin/movie/movie.update';
import CinemaCreatePage from '../pages/admin/cinema/cinema.create';
import CinemaUpdatePage from '../pages/admin/cinema/cinema.update';
import UserCreatePage from '../pages/admin/user/user.create';
import SnackUpdatePage from '../pages/admin/snack/snack.update';
import SnackCreatePage from '../pages/admin/snack/snack.create';
import StatisticAdminPage from '../pages/admin/statistic/statistic.admin';
import AdminProtectedRoute from '../providers/admin.provider';

const AdminRoutes: RouteObject = {
  element: <AdminProtectedRoute />,
  children: [
    {
      element: <AdminLayout />,
      children: [
        {
          index: true,
          element: <Navigate to={'statistic'} replace />,
        },
        {
          path: 'statistic',
          element: <StatisticAdminPage />,
        },
        {
          path: 'users',
          children: [
            {
              index: true,
              element: <UserPage />,
            },
            {
              path: 'create',
              element: <UserCreatePage />,
            },
          ],
        },
        {
          path: 'cinemas',
          children: [
            {
              index: true,
              element: <CinemaPage />,
            },
            {
              path: 'create',
              element: <CinemaCreatePage />,
            },
            {
              path: 'update/:id',
              element: <CinemaUpdatePage />,
            },
          ],
        },
        {
          path: 'movies',
          children: [
            {
              index: true,
              element: <MoviePage />,
            },
            {
              path: 'create',
              element: <MovieCreatePage />,
            },
            {
              path: 'update/:id',
              element: <MovieUpdatePage />,
            },
          ],
        },
        {
          path: 'snacks',
          children: [
            {
              index: true,
              element: <SnackPage />,
            },
            {
              path: 'create',
              element: <SnackCreatePage />,
            },
            {
              path: 'update/:id',
              element: <SnackUpdatePage />,
            },
          ],
        },
        {
          path: 'actors',
          children: [
            {
              index: true,
              element: <ActorPage />,
            },
            {
              path: 'create',
              element: <ActorCreatePage />,
            },
            {
              path: 'update/:id',
              element: <ActorUpdatePage />,
            },
          ],
        },
        {
          path: 'directors',
          children: [
            {
              index: true,
              element: <DirectorPage />,
            },
            {
              path: 'create',
              element: <DirectorCreatePage />,
            },
            {
              path: 'update/:id',
              element: <DirectorUpdatePage />,
            },
          ],
        },
        {
          path: 'categories',
          element: <CategoryPage />,
        },
        {
          path: 'manufacturers',
          element: <ManufacturerPage />,
        },
      ],
    },
  ],
  errorElement: <NotFound />,
};

export default AdminRoutes;
