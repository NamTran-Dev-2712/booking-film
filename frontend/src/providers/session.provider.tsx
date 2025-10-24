import { useEffect } from 'react';
import { useAuthStore } from '../stores/auth.store';
import { authService } from '../services/auth/auth.service';
import { Outlet } from 'react-router-dom';
import type { PropsWithChildren } from 'react';

const SessionProvider = ({ children }: PropsWithChildren) => {
  const { isAuth } = useAuthStore();

  const fetchProfile = async () => {
    await authService.getProfile();
  };

  useEffect(() => {
    if (isAuth) {
      fetchProfile();
    }
  }, [isAuth]);

  return <>{children ?? <Outlet />}</>;
};

export default SessionProvider;
