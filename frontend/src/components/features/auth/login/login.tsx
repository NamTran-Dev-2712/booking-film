import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import InputWithIcon from '../../../ui/input/custom-input';
import PasswordInput from '../../../ui/input/custom-password.input';
import SocialLogin from '../social';
import { createLoginSchema, type LoginSchema } from '../../../../common/libs/zod/auth/login.schema';
import { authService } from '../../../../services/auth/auth.service';
import { useToast } from '../../../../hooks/use-toast';
import { useMemo } from 'react';
import { Role } from '../../../../common/constants/user.constants';

const LoginPage = () => {
  const { t, i18n } = useTranslation('auth');
  const location = useLocation();
  const navigate = useNavigate();
  const from = location.state?.from || '/';

  console.log(i18n.language);

  const schema = useMemo(() => {
    return createLoginSchema(t);
  }, [t, i18n.language]);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginSchema>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: location.state?.email || '',
      password: '',
    },
  });

  const toastRef = useToast();

  const onSubmit = async (data: LoginSchema) => {
    const res = await authService.login(data);
    if (res.success) {
      console.log(res);
      toastRef.current?.show({
        severity: 'success',
        detail: res.message,
        life: 2200,
      });
      console.log(res.data?.role);
      if (res.data?.role === Role.ADMIN) return navigate('/admin', { replace: true });
      if (res.data?.role === Role.MANAGER) return navigate('/manager', { replace: true });
      return navigate(from, { replace: true });
    } else {
      toastRef.current?.show({
        severity: 'error',
        detail: res.message || t('toast.updateError'),
        life: 3000,
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-5">
      <div className="w-full max-w-md">
        <Card className="shadow-2xl border border-slate-700 bg-transparent rounded-2xl overflow-hidden text-white">
          <div className="p-8">
            <div className="text-center mb-5">
              {/* Dịch: auth.login.title */}
              <h1 className="text-3xl font-bold text-white mb-2">{t('login.title')}</h1>
              {/* Dịch: auth.login.subtitle */}
              <p className="text-slate-300">{t('login.subtitle')}</p>

              <div className="w-24 h-24 bg-gradient-to-r from-purple-600 to-indigo-500 rounded-full mx-auto mt-5 flex items-center justify-center shadow-lg">
                <i className="pi pi-user text-white text-3xl" />
              </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <Controller
                name="email"
                control={control}
                render={({ field }) => (
                  <InputWithIcon
                    id="email"
                    label={t('common.email')}
                    placeholder={t('login.emailPlaceholder')}
                    iconClass="pi pi-envelope"
                    error={errors.email?.message}
                    {...field}
                  />
                )}
              />

              <Controller
                name="password"
                control={control}
                render={({ field }) => (
                  <PasswordInput
                    id="password"
                    // Dịch: auth.common.password
                    label={t('common.password')}
                    // Dịch: auth.login.passwordPlaceholder
                    placeholder={t('login.passwordPlaceholder')}
                    error={errors.password?.message}
                    {...field}
                  />
                )}
              />

              <div className="flex items-center justify-end">
                <NavLink
                  to="/auth/forgot-password"
                  className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
                >
                  {/* Dịch: auth.login.forgot */}
                  {t('login.forgot')}
                </NavLink>
              </div>

              <Button
                type="submit"
                // Dịch: auth.login.submit
                label={t('login.submit')}
                icon="pi pi-sign-in"
                loading={isSubmitting}
                className="w-full m-0 p-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 transition-all duration-200 text-white font-semibold rounded-lg shadow-lg"
              />

              <div className="flex items-center my-3">
                <div className="flex-grow border-t border-slate-600" />
                {/* Dịch: auth.common.or */}
                <span className="mx-4 text-slate-400 text-sm">{t('common.or')}</span>
                <div className="flex-grow border-t border-slate-600" />
              </div>
            </form>

            <SocialLogin />

            <div className="text-center mt-8 pt-6 border-t border-slate-700">
              <p className="text-sm text-slate-400">
                {/* Dịch: auth.login.noAccount */}
                {t('login.noAccount')}{' '}
                <NavLink
                  to="/auth/register"
                  className="text-purple-400 hover:text-purple-300 font-semibold"
                >
                  {/* Dịch: auth.login.signupLink */}
                  {t('login.signupLink')}
                </NavLink>
              </p>
            </div>
          </div>
        </Card>

        <div className="text-center mt-6">
          <p className="text-xs text-slate-500">
            {/* Dịch: auth.login.footerNote */}
            {t('login.footerNote', {
              terms: t('common.terms'),
              privacy: t('common.privacy'),
            })}
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
