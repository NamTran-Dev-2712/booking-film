import { Navigate, type RouteObject } from 'react-router-dom';
import ManagerLayout from '../layouts/manager/manager.layout';
import SnackPage from '../pages/manager/snack';
import TheaterPage from '../pages/manager/theater/theater';
import SchedulePage from '../pages/manager/schedule/schedule';
import TransactionPage from '../pages/manager/transaction/transaction';
import NotFound from '../components/features/public/not-found/not-found';
import TheaterCreatePage from '../pages/manager/theater/theater.create';
import ScheduleCreatePage from '../pages/manager/schedule/schedule.create';
import TheaterUpdatePage from '../pages/manager/theater/theater.update';
import ScheduleUpdatePage from '../pages/manager/schedule/schedule.update';
import TicketPage from '../pages/manager/ticket/ticket';
import TicketCreatePage from '../pages/manager/ticket/ticket.create';
import TicketUpdatePage from '../pages/manager/ticket/ticket.update';
import StatisticManagerPage from '../pages/manager/statistic.manager';
import DetailTransactionPage from '../pages/manager/transaction/detail-transaction';
import ManagerProtectedRoute from '../providers/manager.provider';

const ManagerRoutes: RouteObject = {
  element: <ManagerProtectedRoute />,
  children: [
    {
      element: <ManagerLayout />,
      children: [
        {
          index: true,
          element: <Navigate to={'statistic'} replace />,
        },
        {
          path: 'statistic',
          element: <StatisticManagerPage />,
        },
        {
          path: 'snacks',
          element: <SnackPage />,
        },
        {
          path: 'theaters',
          children: [
            {
              index: true,
              element: <TheaterPage />,
            },
            {
              path: 'create',
              element: <TheaterCreatePage />,
            },
            {
              path: 'update/:id',
              element: <TheaterUpdatePage />,
            },
          ],
        },
        {
          path: 'schedules',
          children: [
            {
              index: true,
              element: <SchedulePage />,
            },
            {
              path: 'create',
              element: <ScheduleCreatePage />,
            },
            {
              path: 'update/:id',
              element: <ScheduleUpdatePage />,
            },
          ],
        },
        {
          path: 'ticket',
          children: [
            {
              index: true,
              element: <TicketPage />,
            },
            {
              path: 'create',
              element: <TicketCreatePage />,
            },
            {
              path: 'update/:id',
              element: <TicketUpdatePage />,
            },
          ],
        },
        {
          path: 'transactions',
          children: [
            {
              index: true,
              element: <TransactionPage />,
            },
            {
              path: ':orderCode',
              element: <DetailTransactionPage />,
            },
          ],
        },
      ],
    },
  ],

  errorElement: <NotFound />,
};

export default ManagerRoutes;
