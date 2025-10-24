import { createBrowserRouter } from 'react-router-dom';
import LayoutWrapper from '../layouts/layout.wrapper';
import ClientRoutes from './client.route';
import ManagerRoutes from './manger.route';
import AdminRoutes from './admin.route';
import NotFound from '../components/features/public/not-found/not-found';
import Forbidden403 from '../components/features/public/forbidden/forbidden';
const router = createBrowserRouter([
  {
    element: <LayoutWrapper />,
    children: [
      {
        path: '/',
        children: [ClientRoutes],
        errorElement: <NotFound />,
      },
      {
        path: '/403',
        element: <Forbidden403 />,
      },
      {
        path: '/manager',
        children: [ManagerRoutes],
        errorElement: <NotFound />,
      },
      {
        path: '/admin',
        children: [AdminRoutes],
        errorElement: <NotFound />,
      },
    ],
    errorElement: <NotFound />,
  },
]);

export default router;
