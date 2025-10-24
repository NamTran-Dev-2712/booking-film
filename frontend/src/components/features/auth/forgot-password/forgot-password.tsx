import { useMemo, useRef } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Toast } from 'primereact/toast';
import { useTranslation } from 'react-i18next'; // Import useTranslation

import InputWithIcon from '../../../ui/input/custom-input';
import {
  createForgotPasswordSchema,
  type ForgotPasswordSchema,
} from '../../../../common/libs/zod/auth/forgot-password.schema';
import { NavLink } from 'react-router-dom';
import { authService } from '../../../../services/auth/auth.service';

const ForgotPasswordComponent = () => {
  const { t, i18n } = useTranslation('auth');

  const schema = useMemo(() => {
    return createForgotPasswordSchema(t);
  }, [t, i18n.language]);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordSchema>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: '',
    },
  });

  const toast = useRef<Toast>(null);

  const onSubmit = async (data: ForgotPasswordSchema) => {
    const res = await authService.forgotPassword(data);
    console.log(data);
    if (res.success) {
      // Dịch toast success: auth.toast.resetSent
      toast.current?.show({ severity: 'success', summary: t('toast.resetSent') });
    } else {
      // Dịch toast error: auth.toast.errorGeneric (hoặc dùng res.message)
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
              {/* Dịch: Quên mật khẩu -> auth.forgot.title */}
              <h1 className="text-3xl font-bold text-white mb-2">{t('forgot.title')}</h1>
              {/* Dịch: Nhập email để nhận link đặt lại mật khẩu -> auth.forgot.subtitle */}
              <p className="text-slate-300">{t('forgot.subtitle')}</p>
              <div className="w-24 h-24 bg-gradient-to-r from-purple-600 to-indigo-500 rounded-full mx-auto mt-5 flex items-center justify-center shadow-lg">
                <i className="pi pi-envelope text-white text-3xl"></i>
              </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <Controller
                name="email"
                control={control}
                render={({ field }) => (
                  <InputWithIcon
                    id="email"
                    // Dịch: Email -> auth.common.email
                    label={t('common.email')}
                    // Dịch: Nhập email của bạn -> auth.forgot.emailPlaceholder
                    placeholder={t('forgot.emailPlaceholder')}
                    iconClass="pi pi-envelope"
                    error={errors.email?.message}
                    {...field}
                  />
                )}
              />

              <Button
                type="submit"
                // Dịch: Gửi yêu cầu -> auth.forgot.submit
                label={t('forgot.submit')}
                icon="pi pi-send"
                loading={isSubmitting}
                className="w-full m-0 p-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 transition-all duration-200 text-white font-semibold rounded-lg shadow-lg"
              />

              <div className="flex items-center my-3">
                <div className="flex-grow border-t border-slate-600" />
              </div>
            </form>

            <div className="text-center mt-8 pt-6 border-t border-slate-700">
              <p className="text-sm text-slate-400">
                {/* Dịch: Quay lại trang -> auth.common.back (hoặc tự tạo key) */}
                {t('common.back')}{' '}
                <NavLink
                  to="/auth/login"
                  className="text-purple-400 hover:text-purple-300 font-semibold"
                >
                  {/* Dịch: Đăng nhập -> auth.forgot.backToLogin (Key phù hợp hơn) */}
                  {t('forgot.backToLogin')}
                </NavLink>
              </p>
            </div>
          </div>
        </Card>

        <div className="text-center mt-6">
          <p className="text-xs text-slate-500">
            {/* Dịch: Sử dụng email đã đăng ký để nhận link đặt lại mật khẩu. -> auth.forgot.notice */}
            {t('forgot.notice')}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordComponent;
