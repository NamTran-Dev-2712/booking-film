import type { RouteObject } from 'react-router-dom';
import DetailMoviePage from '../pages/movie/detail-movie';
import MoviePage from '../pages/movie/movie';

const MovieRoutes: RouteObject = {
  path: 'movie',
  children: [
    {
      path: '',
      index: true,
      element: <MoviePage />,
    },
    {
      path: ':slug',
      element: <DetailMoviePage />,
    },
  ],
};

export default MovieRoutes;
