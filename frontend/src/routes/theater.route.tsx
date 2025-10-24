import type { RouteObject } from 'react-router-dom';
import DetailTheaterPage from '../pages/theater/detail-theater';

const TheaterRoutes: RouteObject = {
  path: 'theater',
  children: [
    {
      path: ':slug',
      element: <DetailTheaterPage />,
    },
  ],
};

export default TheaterRoutes;
