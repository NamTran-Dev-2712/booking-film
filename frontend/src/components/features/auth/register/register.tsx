import React, { useMemo, useRef, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Toast } from 'primereact/toast';
import InputWithIcon from '../../../ui/input/custom-input';
import PasswordInput from '../../../ui/input/custom-password.input';
import SocialLogin from '../social';
import { Sex } from '../../../../common/constants/sex.constants';
import { NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next'; // Import useTranslation

import {
  createRegisterSchema,
  type RegisterSchema,
} from '../../../../common/libs/zod/auth/register.schema';
import { authService } from '../../../../services/auth/auth.service';
import { Calendar } from 'primereact/calendar';

const RegisterComponent: React.FC = () => {
  const navigate = useNavigate();
  const toast = useRef<Toast>(null);
  const { t, i18n } = useTranslation('auth');

  const [avatarPreview, setAvatarPreview] = useState<string>(
    '/src/assets/images/default-avatar.jpg'
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const schema = useMemo(() => {
    return createRegisterSchema(t);
  }, [t, i18n.language]);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm<RegisterSchema>({
    resolver: zodResolver(schema),
    defaultValues: {
      full_name: '',
      phone: '',
      email: '',
      password: '',
      confirm_password: '',
      sex: Sex.Male,
      avatar: undefined,
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarPreview(URL.createObjectURL(file)); // Preview ảnh
      setValue('avatar', file);
    }
  };

  const onSubmit = async (data: RegisterSchema) => {
    const formData = new FormData();
    formData.append('full_name', data.full_name);
    formData.append('phone', data.phone);
    formData.append('email', data.email);
    formData.append('password', data.password);
    formData.append('birthday', data.birthday ? data.birthday.toISOString().split('T')[0] : '');
    formData.append('sex', data.sex);
    if (data.avatar) {
      formData.append('avatar', data.avatar);
    }
    console.log(data.avatar);
    const res = await authService.register(formData);

    if (res.success) {
      // Dịch toast success
      toast.current?.show({ severity: 'success', summary: t('toast.registerSuccess') });
      navigate('/auth/login', { state: res.data?.email });
    } else {
      // Dùng toast thất bại với message từ server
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
              {/* Dịch: Tạo tài khoản mới -> auth.register.title */}
              <h1 className="text-3xl font-bold mb-2">{t('register.title')}</h1>
              {/* Dịch: Điền thông tin để bắt đầu -> auth.register.subtitle */}
              <p className="text-slate-300">{t('register.subtitle')}</p>

              {/* Avatar upload (Không dịch) */}
              <div
                className="relative w-24 h-24 rounded-full mx-auto mt-5 shadow-lg cursor-pointer group"
                onClick={() => fileInputRef.current?.click()}
              >
                <img
                  src={avatarPreview}
                  alt="User Avatar"
                  className="w-full h-full object-cover rounded-full shadow"
                />
                <div className="absolute bottom-1 right-1 bg-gradient-to-r from-purple-500 to-indigo-500 w-7 h-7 flex items-center justify-center rounded-full shadow-md transition-transform group-hover:scale-110">
                  <i className="pi pi-plus text-white text-sm"></i>
                </div>
              </div>

              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                className="hidden"
                onChange={handleFileChange}
              />
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Full name */}
              <Controller
                name="full_name"
                control={control}
                render={({ field }) => (
                  <InputWithIcon
                    id="fullName"
                    // Dịch: Họ và tên -> auth.common.fullName
                    label={t('common.fullName')}
                    iconClass="pi pi-user"
                    // Dịch: Nhập họ và tên -> auth.register.fullNamePlaceholder
                    placeholder={t('register.fullNamePlaceholder')}
                    value={field.value}
                    onChange={field.onChange}
                    error={errors.full_name?.message}
                  />
                )}
              />

              {/* Phone */}
              <Controller
                name="phone"
                control={control}
                render={({ field }) => (
                  <InputWithIcon
                    id="phone"
                    // Dịch: Số điện thoại -> auth.common.phone
                    label={t('common.phone')}
                    iconClass="pi pi-phone"
                    // Dịch: Nhập số điện thoại -> auth.register.phonePlaceholder
                    placeholder={t('register.phonePlaceholder')}
                    value={field.value}
                    onChange={field.onChange}
                    error={errors.phone?.message}
                  />
                )}
              />

              {/* Email */}
              <Controller
                name="email"
                control={control}
                render={({ field }) => (
                  <InputWithIcon
                    id="email"
                    // Dịch: Email -> auth.common.email
                    label={t('common.email')}
                    iconClass="pi pi-envelope"
                    type="email"
                    // Dịch: Nhập email -> auth.register.emailPlaceholder
                    placeholder={t('register.emailPlaceholder')}
                    value={field.value}
                    onChange={field.onChange}
                    error={errors.email?.message}
                  />
                )}
              />

              {/* Password */}
              <Controller
                name="password"
                control={control}
                render={({ field }) => (
                  <PasswordInput
                    id="password"
                    // Dịch: Mật khẩu -> auth.common.password
                    label={t('common.password')}
                    // Dịch placeholder nếu cần
                    placeholder={t('register.passwordPlaceholder')}
                    value={field.value}
                    onChange={field.onChange}
                    error={errors.password?.message}
                  />
                )}
              />

              {/* Confirm password */}
              <Controller
                name="confirm_password"
                control={control}
                render={({ field }) => (
                  <PasswordInput
                    id="confirmPassword"
                    // Dịch: Xác nhận mật khẩu -> auth.common.confirmPassword
                    label={t('common.confirmPassword')}
                    // Dịch placeholder nếu cần
                    placeholder={t('register.confirmPasswordPlaceholder')}
                    value={field.value}
                    onChange={field.onChange}
                    error={errors.confirm_password?.message}
                  />
                )}
              />

              {/* Birthday */}
              <Controller
                name="birthday"
                control={control}
                render={({ field }) => {
                  const isError = !!errors.birthday;
                  const calendarId = 'birthday';

                  return (
                    <div className="flex flex-col gap-1 w-full">
                      <label
                        htmlFor={calendarId}
                        className="block text-sm font-medium text-slate-300"
                      >
                        {/* Dịch: Ngày sinh -> auth.common.birthday */}
                        {t('common.birthday')}
                      </label>
                      <Calendar
                        id={calendarId}
                        showIcon
                        maxDate={new Date()}
                        // Dịch placeholder nếu cần
                        placeholder={t('register.birthdayPlaceholder')}
                        value={field.value ? new Date(field.value) : null}
                        onChange={e => field.onChange(e.value)}
                        className={`w-full rounded-lg custom-birthday-calendar text-white border transition-colors
              ${isError ? 'border-red-500 focus:border-red-400' : 'border-slate-600 focus:border-blue-500'}
              focus:ring-2 focus:ring-blue-500 focus:outline-none`}
                      />
                      {isError && (
                        <small className="text-red-400 text-sm">{errors.birthday?.message}</small>
                      )}
                    </div>
                  );
                }}
              />

              {/* Sex */}
              <Controller
                name="sex"
                control={control}
                render={({ field }) => (
                  <div className="space-y-1">
                    <label htmlFor="sex" className="block text-sm font-medium text-slate-300 mb-1">
                      {/* Dịch: Giới tính -> auth.common.gender */}
                      {t('common.gender')}
                    </label>
                    <select
                      id="sex"
                      {...field}
                      className="w-full p-3 bg-transparent border border-slate-600 text-white rounded-lg focus:ring-2"
                    >
                      {/* Dịch: Nam -> auth.common.male */}
                      <option value={Sex.Male} className="bg-slate-800 text-white">
                        {t('common.male')}
                      </option>
                      {/* Dịch: Nữ -> auth.common.female */}
                      <option value={Sex.Female} className="bg-slate-800 text-white">
                        {t('common.female')}
                      </option>
                    </select>

                    {errors.sex && <p className="text-red-400 text-sm">{errors.sex.message}</p>}
                  </div>
                )}
              />

              <Button
                // Dịch: Đăng ký -> auth.register.submit
                label={t('register.submit')}
                icon="pi pi-user-plus"
                loading={isSubmitting}
                type="submit"
                className="w-full m-0 p-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 transition-all duration-200 text-white font-semibold rounded-lg shadow-lg"
              />

              <div className="flex items-center my-3">
                <div className="flex-grow border-t border-slate-600" />
                {/* Dịch: Hoặc -> auth.common.or */}
                <span className="mx-4 text-slate-400 text-sm">{t('common.or')}</span>
                <div className="flex-grow border-t border-slate-600" />
              </div>
            </form>
            <SocialLogin />

            <div className="text-center mt-8 pt-6 border-t border-slate-700">
              <p className="text-sm text-slate-400">
                {/* Dịch: Đã có tài khoản? -> auth.register.hasAccount */}
                {t('register.hasAccount')}{' '}
                <NavLink
                  to="/auth/login"
                  className="text-purple-400 hover:text-purple-300 font-semibold"
                >
                  {/* Dịch: Đăng nhập -> auth.register.loginLink */}
                  {t('register.loginLink')}
                </NavLink>
              </p>
            </div>
          </div>
        </Card>

        <div className="text-center mt-6">
          <p className="text-xs text-slate-500">
            {/* Dịch: Khi đăng ký, bạn đồng ý với Điều khoản và Chính sách bảo mật -> auth.register.agreeNote */}
            {t('register.agreeNote', {
              terms: (
                <a href="#" className="text-purple-400 hover:underline">
                  {t('common.terms')}
                </a>
              ),
              privacy: (
                <a href="#" className="text-purple-400 hover:underline">
                  {t('common.privacy')}
                </a>
              ),
            })}
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterComponent;
