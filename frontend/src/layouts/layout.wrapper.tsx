import { Outlet } from 'react-router-dom';
import ToastProvider from '../providers/toast.provider';
import SessionProvider from '../providers/session.provider';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

const LayoutWrapper = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <ToastProvider>
          <Outlet />
        </ToastProvider>
      </SessionProvider>
    </QueryClientProvider>
  );
};

export default LayoutWrapper;
