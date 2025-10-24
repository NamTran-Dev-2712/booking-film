import { useMemo, useState } from 'react';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { InputText } from 'primereact/inputtext';
import { Calendar } from 'primereact/calendar';
import { Dropdown } from 'primereact/dropdown';
import { useAuthStore } from '../../../../stores/auth.store';
import dayjs from 'dayjs';
import { userService } from '../../../../services/user/user.service';
import { Sex } from '../../../../common/constants/sex.constants';
import type { LoginResponse } from '../../../../services/auth/dto/login.response';
import { useToast } from '../../../../hooks/use-toast';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  createUpdateInfoSchema,
  type UpdateInfoSchema,
} from '../../../../common/libs/zod/auth/update-info.schema';
import { useTranslation } from 'react-i18next';

const ProfileInfo = () => {
  const { t } = useTranslation('profile');
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const { user, setUser } = useAuthStore();
  const toastRef = useToast();

  const { t: t1, i18n } = useTranslation('auth');

  const schema = useMemo(() => {
    return createUpdateInfoSchema(t1);
  }, [t, i18n.language]);
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<UpdateInfoSchema>({
    resolver: zodResolver(schema),
    defaultValues: {
      full_name: user?.full_name || '',
      phone: user?.phone || '',
      dob: user?.birthday ? new Date(user.birthday) : undefined,
      gender: user?.sex || undefined,
    },
  });

  const genders = [
    { label: t('info.gender.male'), value: Sex.Male },
    { label: t('info.gender.female'), value: Sex.Female },
  ];

  const handleSave = async (data: UpdateInfoSchema) => {
    const request = new FormData();
    request.append('full_name', data.full_name);
    request.append('phone', data.phone || '');
    if (data.gender) request.append('sex', data.gender);
    request.append('birthday', data.dob ? dayjs(data.dob).format('YYYY-MM-DD') : '');

    setLoading(true);
    const res = await userService.updateUser(user?.id || 0, request);

    if (res.success) {
      setEditMode(false);
      if (user) {
        const updatedUser: LoginResponse = {
          ...user,
          full_name: data.full_name,
          phone: data.phone || '',
          birthday: data.dob ? dayjs(data.dob).toDate() : user.birthday,
          sex: data.gender === Sex.Male ? Sex.Male : Sex.Female,
        };
        setUser(updatedUser);
      }
      toastRef.current?.show({
        severity: 'success',
        summary: t('toast.success'),
        detail: t('toast.updateSuccess'),
        life: 2200,
      });
    } else {
      toastRef.current?.show({
        severity: 'error',
        summary: t('toast.error'),
        detail: res.message || t('toast.updateError'),
        life: 3000,
      });
    }
    setLoading(false);
  };

  return (
    <div className="w-full md:px-4 py-10">
      <Card
        className="
          w-full mx-auto rounded-3xl overflow-hidden
          border border-white/10
          bg-white/80 dark:bg-slate-900/65
          backdrop-blur-xl shadow-[0_24px_80px_-24px_rgba(0,0,0,0.65)]
        "
      >
        {/* Header */}
        <div
          className="
            relative -mx-6 -mt-6 px-6 py-6 md:px-8 md:py-8
            bg-gradient-to-r from-indigo-500/25 via-fuchsia-500/20 to-cyan-500/25
            border-b border-white/10
          "
        >
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl grid place-items-center bg-indigo-500/25 text-indigo-100 ring-1 ring-inset ring-white/15">
                <i className="pi pi-user text-lg" />
              </div>
              <div>
                <h3 className="text-base md:text-xl font-semibold text-slate-900 dark:text-slate-100">
                  {t('info.title')}
                </h3>
                <p className="text-xs md:text-sm text-slate-700/80 dark:text-slate-300/85">
                  {t('info.subtitle')}
                </p>
              </div>
            </div>

            {!editMode && (
              <Button
                label={t('info.edit')}
                outlined
                onClick={() => setEditMode(true)}
                className="
                  !rounded-full !px-4
                  text-sm md:text-base
                  border-blue-500 text-blue-500
                  hover:!bg-indigo-300/10 hover:!border-blue-600
                  focus:!ring-2 focus:!ring-indigo-300/60 focus:!ring-offset-2 focus:!ring-offset-slate-900
                "
              />
            )}
          </div>
        </div>

        {/* Body / Form */}
        <div className="mt-5 md:p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Full name */}
            <div className="flex flex-col gap-2">
              <label className="font-medium text-slate-900/90 dark:text-slate-100">
                {t('info.fullName')}
              </label>
              <Controller
                name="full_name"
                control={control}
                render={({ field }) => (
                  <InputText
                    {...field}
                    disabled={!editMode}
                    placeholder={t('info.fullName')}
                    className="w-full"
                  />
                )}
              />
              {errors.full_name && <small className="p-error">{errors.full_name.message}</small>}
            </div>

            {/* Phone */}
            <div className="flex flex-col gap-2">
              <label className="font-medium text-slate-900/90 dark:text-slate-100">
                {t('info.phone')}
              </label>
              <Controller
                name="phone"
                control={control}
                render={({ field }) => (
                  <InputText
                    {...field}
                    disabled={!editMode}
                    placeholder={t('info.phone')}
                    className="w-full"
                  />
                )}
              />
              {errors.phone && <small className="p-error">{errors.phone.message}</small>}
            </div>

            {/* Email (read-only) */}
            <div className="flex flex-col gap-2">
              <label className="font-medium text-slate-900/90 dark:text-slate-100">
                {t('info.email')}
              </label>
              <InputText
                value={user?.email || ''}
                disabled
                className="w-full bg-gray-200 dark:bg-slate-700 text-slate-700 dark:text-white/90"
              />
            </div>

            {/* DOB */}
            <div className="flex flex-col gap-2">
              <label className="font-medium text-slate-900/90 dark:text-slate-100">
                {t('info.dob')}
              </label>
              <Controller
                name="dob"
                control={control}
                render={({ field }) => (
                  <Calendar
                    {...field}
                    disabled={!editMode}
                    showIcon
                    dateFormat="dd/mm/yy"
                    className="w-full"
                  />
                )}
              />
              {errors.dob && <small className="p-error">{errors.dob.message}</small>}
            </div>

            {/* Gender */}
            <div className="flex flex-col gap-2 md:col-span-2">
              <label className="font-medium text-slate-900/90 dark:text-slate-100">
                {t('info.gender.label')}
              </label>
              <Controller
                name="gender"
                control={control}
                render={({ field }) => (
                  <Dropdown
                    {...field}
                    options={genders}
                    disabled={!editMode}
                    placeholder={t('info.gender.placeholder')}
                    className="w-full"
                  />
                )}
              />
              {errors.gender && <small className="p-error">{errors.gender.message}</small>}
            </div>
          </div>

          {/* Actions */}
          {editMode && (
            <div className="flex justify-end gap-3 mt-8">
              <Button
                label={t('info.cancel')}
                icon="pi pi-times"
                className="p-button-text"
                onClick={() => {
                  reset();
                  setEditMode(false);
                }}
                disabled={loading}
              />
              <Button
                label={t('info.save')}
                icon="pi pi-check"
                className="p-button-success"
                onClick={handleSubmit(handleSave)}
                disabled={loading}
              />
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default ProfileInfo;
