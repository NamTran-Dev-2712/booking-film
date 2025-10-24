import { useMemo, useRef } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Toast } from 'primereact/toast';
import { useNavigate, useSearchParams, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next'; // Import useTranslation

import PasswordInput from '../../../ui/input/custom-password.input';
import {
  createResetPasswordSchema,
  type ResetPasswordSchema,
} from '../../../../common/libs/zod/auth/reset-password.schema';
import { authService } from '../../../../services/auth/auth.service';

const ResetPasswordComponent = () => {
  const [searchParams] = useSearchParams();
  const resetToken = searchParams.get('token') || '';
  const navigate = useNavigate();
  const toast = useRef<Toast>(null);

  const { t, i18n } = useTranslation('auth');

  const schema = useMemo(() => {
    return createResetPasswordSchema(t);
  }, [t, i18n.language]);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordSchema>({
    resolver: zodResolver(schema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: ResetPasswordSchema) => {
    if (!resetToken) {
      // Dịch thông báo lỗi token
      toast.current?.show({ severity: 'error', summary: t('reset.invalidToken') });
      return;
    }
    const res = await authService.resetPassword({ resetToken, password: data.password });
    if (res.success) {
      toast.current?.show({ severity: 'success', summary: res.message });
      navigate('/auth/login', { state: res.data?.email });
    } else {
      toast.current?.show({ severity: 'error', summary: res.message });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-5">
      <Toast ref={toast} />

      <div className="w-full max-w-md">
        <Card className="shadow-2xl border border-slate-700 bg-transparent rounded-2xl overflow-hidden text-white">
          <div className="p-8">
            <div className="text-center mb-5">
              {/* Dịch: Đặt lại mật khẩu -> auth.reset.title */}
              <h1 className="text-3xl font-bold text-white mb-2">{t('reset.title')}</h1>
              {/* Dịch: Nhập mật khẩu mới cho tài khoản của bạn -> auth.reset.subtitle */}
              <p className="text-slate-300">{t('reset.subtitle')}</p>
              <div className="w-24 h-24 bg-gradient-to-r from-purple-600 to-indigo-500 rounded-full mx-auto mt-5 flex items-center justify-center shadow-lg">
                <i className="pi pi-key text-white text-3xl"></i>
              </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <Controller
                name="password"
                control={control}
                render={({ field }) => (
                  <PasswordInput
                    id="password"
                    // Dịch: Mật khẩu mới -> auth.reset.newPassword
                    label={t('reset.newPassword')}
                    placeholder={t('reset.newPasswordPlaceholder')}
                    error={errors.password?.message}
                    {...field}
                  />
                )}
              />

              <Controller
                name="confirmPassword"
                control={control}
                render={({ field }) => (
                  <PasswordInput
                    id="confirmPassword"
                    // Dịch: Xác nhận mật khẩu -> auth.reset.confirmNewPassword
                    label={t('reset.confirmNewPassword')}
                    placeholder={t('reset.confirmNewPasswordPlaceholder')}
                    error={errors.confirmPassword?.message}
                    {...field}
                  />
                )}
              />

              <Button
                type="submit"
                // Dịch: Đặt lại mật khẩu -> auth.reset.submit
                label={t('reset.submit')}
                icon="pi pi-check"
                loading={isSubmitting}
                className="w-full m-0 p-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 transition-all duration-200 text-white font-semibold rounded-lg shadow-lg"
              />
            </form>

            <div className="text-center mt-8 pt-6 border-t border-slate-700">
              <p className="text-sm text-slate-400">
                {/* Dịch: Quay lại -> auth.common.back (từ namespace common) */}
                {t('common.back')}{' '}
                <NavLink
                  to="/auth/login"
                  className="text-purple-400 hover:text-purple-300 font-semibold"
                >
                  {/* Dịch: Đăng nhập -> auth.login.submit (tái sử dụng key) */}
                  {t('login.submit')}
                </NavLink>
              </p>
            </div>
          </div>
        </Card>

        <div className="text-center mt-6">
          <p className="text-xs text-slate-500">
            {/* Dịch: Đảm bảo mật khẩu mới đủ mạnh... -> auth.reset.footerNotice */}
            {t('reset.footerNotice')}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordComponent;
