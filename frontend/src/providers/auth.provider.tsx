import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/auth.store';
import { Role } from '../common/constants/user.constants';
import { useTranslation } from 'react-i18next';
import { useToast } from '../hooks/use-toast';

export default function AuthProtectedRoute() {
  const location = useLocation();
  const { isAuth, user } = useAuthStore();
  const toast = useToast();
  const { t } = useTranslation('common');

  if (!isAuth) {
    toast.current?.show({
      severity: 'warn',
      summary: t('auth.requiredTitle'),
      detail: t('auth.requiredMessage'),
      life: 3000,
    });

    return <Navigate to="/auth/login" replace state={{ from: location }} />;
  }

  if (user?.role !== Role.USER) {
    toast.current?.show({
      severity: 'error',
      summary: t('forbidden.title'),
      detail: t('forbidden.message'),
      life: 3000,
    });

    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
}
