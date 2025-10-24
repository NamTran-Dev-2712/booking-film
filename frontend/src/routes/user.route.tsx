import type { RouteObject } from 'react-router-dom';
import ProfilePage from '../pages/user/profile';
import HistoryPage from '../pages/user/history';
import DetailHistoryPage from '../pages/user/detail-history';
import AuthProtectedRoute from '../providers/auth.provider';

const UserRoutes: RouteObject = {
  path: 'account',
  element: <AuthProtectedRoute />,
  children: [
    {
      index: true,
      path: 'profile',
      element: <ProfilePage />,
    },
    {
      path: 'history',
      element: <HistoryPage />,
    },
    {
      path: 'history/:orderCode',
      element: <DetailHistoryPage />,
    },
  ],
};

export default UserRoutes;
