import { useMemo, useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { FileUpload } from 'primereact/fileupload';
import { Button } from 'primereact/button';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { userSchema, type UserSchema } from '../../../../common/libs/zod/admin/user/user.schema';
import { Role } from '../../../../common/constants/user.constants';
import { Sex } from '../../../../common/constants/sex.constants';
import dayjs from 'dayjs';
import { userService } from '../../../../services/user/user.service';
import { useToast } from '../../../../hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

const UserForm = () => {
  const [loading, setLoading] = useState(false);
  const [isNewAvatar, setIsNewAvatar] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const toastRef = useToast();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<UserSchema>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: undefined,
      email: undefined,
      phone: undefined,
      sex: Sex.Male,
      birthday: undefined,
      role: Role.MANAGER,
      avatar: undefined,
    },
  });

  const sexOptions = useMemo(
    () => [
      { label: 'Nam', value: Sex.Male },
      { label: 'Nữ', value: Sex.Female },
    ],
    []
  );

  const onSubmit = async (data: UserSchema) => {
    setLoading(true);
    const formData: FormData = new FormData();
    formData.append('full_name', data.name);
    formData.append('phone', data.phone);
    formData.append('email', data.email || '');
    formData.append('password', data.password || '');
    formData.append('birthday', dayjs(data.birthday).format('YYYY-MM-DD'));

    if (data.avatar instanceof File && isNewAvatar) {
      formData.append('avatar', data.avatar);
    }

    formData.append('sex', data.sex);
    formData.append('role', data.role);

    const res = await userService.createUser(formData);

    if (res.success) {
      toastRef.current?.show({
        severity: 'success',
        summary: 'Success',
        detail: 'User created successfully',
        life: 3000,
      });

      reset();
    } else {
      toastRef.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: `User creation failed ${res.message}`,
        life: 3000,
      });
    }
    queryClient.invalidateQueries({ queryKey: ['user'] });

    setLoading(false);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="w-full flex flex-col items-center gap-6 max-w-3xl p-4 md:p-6 bg-white rounded-lg shadow-md"
    >
      {/* Name */}
      <div className="w-full flex flex-col gap-2">
        <label htmlFor="name">
          Full Name <span className="text-red-500">*</span>
        </label>
        <InputText
          id="name"
          placeholder="Enter fullname"
          {...register('name')}
          className={errors.name ? 'p-invalid' : ''}
        />
        {errors.name && <small className="p-error">{errors.name.message}</small>}
      </div>

      {/* Email */}
      <div className="w-full flex flex-col gap-2">
        <label htmlFor="email">
          Email <span className="text-red-500">*</span>
        </label>
        <InputText
          id="email"
          placeholder="Enter email"
          {...register('email')}
          className={errors.email ? 'p-invalid' : ''}
        />
        {errors.email && <small className="p-error">{errors.email.message}</small>}
      </div>

      {/* Phone */}
      <div className="w-full flex flex-col gap-2">
        <label htmlFor="phone">
          Phone Number <span className="text-red-500">*</span>
        </label>
        <InputText
          id="phone"
          placeholder="Enter phone number"
          {...register('phone')}
          className={errors.phone ? 'p-invalid' : ''}
        />
        {errors.phone && <small className="p-error">{errors.phone.message}</small>}
      </div>

      {/* Password */}
      <div className="w-full flex flex-col gap-2">
        <label htmlFor="password">
          Password <span className="text-red-500">*</span>
        </label>
        <div className="p-inputgroup">
          <InputText
            id="password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter password"
            {...register('password')}
            className={errors.password ? 'p-invalid' : ''}
          />
          <Button
            type="button"
            icon={showPassword ? 'pi pi-eye-slash' : 'pi pi-eye'}
            onClick={() => setShowPassword(prev => !prev)}
            outlined
          />
        </div>
        {errors.password && <small className="p-error">{errors.password.message}</small>}
      </div>

      {/* Confirm Password */}
      <div className="w-full flex flex-col gap-2">
        <label htmlFor="confirm_password">
          Confirm Password <span className="text-red-500">*</span>
        </label>
        <div className="p-inputgroup">
          <InputText
            id="confirm_password"
            type={showConfirmPassword ? 'text' : 'password'}
            placeholder="Confirm password"
            {...register('confirm_password')}
            className={errors.confirm_password ? 'p-invalid' : ''}
          />
          <Button
            type="button"
            icon={showConfirmPassword ? 'pi pi-eye-slash' : 'pi pi-eye'}
            onClick={() => setShowConfirmPassword(prev => !prev)}
            outlined
          />
        </div>
        {errors.confirm_password && (
          <small className="p-error">{errors.confirm_password.message}</small>
        )}
      </div>

      {/* Sex */}
      <div className="w-full flex flex-col gap-2">
        <label htmlFor="sex">Sex</label>
        <Controller
          name="sex"
          control={control}
          render={({ field }) => (
            <Dropdown
              options={sexOptions}
              optionLabel="label"
              optionValue="value"
              placeholder="Select sex"
              value={field.value}
              onChange={e => field.onChange(e.value)}
              className="w-full"
            />
          )}
        />
        {errors.sex && <small className="p-error">{errors.sex.message}</small>}
      </div>

      {/* Birthday */}
      <div className="w-full flex flex-col gap-2">
        <label htmlFor="birthday">Birthday</label>
        <Controller
          name="birthday"
          control={control}
          render={({ field }) => (
            <Calendar
              id="birthday"
              value={field.value}
              onChange={e => field.onChange(e.value)}
              dateFormat="dd/mm/yy"
              placeholder="Select your birthday"
              showIcon
              className="w-full"
            />
          )}
        />
        {errors.birthday && <small className="p-error">{errors.birthday.message}</small>}
      </div>

      {/* Avatar */}
      <div className="w-full flex flex-col gap-2">
        <label htmlFor="avatar">
          Avatar <span className="text-red-500">*</span>
        </label>

        <Controller
          name="avatar"
          control={control}
          render={({ field }) => (
            <div className="card">
              <FileUpload
                mode="advanced"
                name="image"
                accept="image/*"
                maxFileSize={4 * 1024 * 1024}
                chooseLabel="Select image"
                onSelect={e => {
                  field.onChange(e.files?.[0]);
                  setIsNewAvatar(true);
                }}
                emptyTemplate={<p className="m-0">Drag and drop an image here to upload.</p>}
                auto
                className={errors.avatar ? 'p-invalid custom-fileupload' : 'custom-fileupload'}
              />
            </div>
          )}
        />
        {errors.avatar && <small className="p-error">{errors.avatar.message}</small>}
      </div>

      {/* Role */}
      <div className="w-full flex flex-col gap-2">
        <label htmlFor="role">Role</label>
        <Controller
          name="role"
          control={control}
          render={({ field }) => (
            <InputText placeholder="Select role" value={field.value} disabled className="w-full" />
          )}
        />
        {errors.role && <small className="p-error">{errors.role.message}</small>}
      </div>

      {/* Submit */}
      <div className="w-full flex flex-col gap-2">
        <Button label={'Create User'} type="submit" loading={loading} className="w-full" />
      </div>
    </form>
  );
};

export default UserForm;
