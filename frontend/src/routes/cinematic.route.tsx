import type { RouteObject } from 'react-router-dom';
import ActorPage from '../pages/cinematic/actor';
import DetailActorPage from '../pages/cinematic/detail-actor';
import DirectorPage from '../pages/cinematic/director';
import DetailDirectorPage from '../pages/cinematic/detail-director';

const CinematicRoutes: RouteObject = {
  path: 'cinematic',
  children: [
    {
      path: 'actor',
      element: <ActorPage />,
    },
    {
      path: 'actor/:slug',
      element: <DetailActorPage />,
    },
    {
      path: 'director',
      element: <DirectorPage />,
    },
    {
      path: 'director/:slug',
      element: <DetailDirectorPage />,
    },
  ],
};

export default CinematicRoutes;
