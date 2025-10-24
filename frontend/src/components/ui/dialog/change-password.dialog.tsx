import { useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { useAuthStore } from '../../../stores/auth.store';
import { userService } from '../../../services/user/user.service';
import type { UpdatePasswordRequest } from '../../../services/user/dto/update-password.request';
import type { LoginResponse } from '../../../services/auth/dto/login.response';
import { useToast } from '../../../hooks/use-toast';
import { useTranslation } from 'react-i18next';

interface Props {
  visible: boolean;
  setVisible: (v: boolean) => void;
}

// Chỉ dùng code lỗi, không dùng câu chữ
type ErrKey = '' | 'requiredCurrent' | 'requiredNew' | 'requiredConfirm' | 'notMatch';

const ChangePasswordDialog = ({ visible, setVisible }: Props) => {
  const { t } = useTranslation('profile');
  const { user, setUser } = useAuthStore();
  const toastRef = useToast();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState<{
    currentPassword: ErrKey;
    newPassword: ErrKey;
    confirmPassword: ErrKey;
  }>({ currentPassword: '', newPassword: '', confirmPassword: '' });

  const [showPassword, setShowPassword] = useState({ current: false, new: false, confirm: false });

  const handleChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: '' })); // clear lỗi field đó
  };

  const validateForm = () => {
    let ok = true;
    const next: typeof errors = { currentPassword: '', newPassword: '', confirmPassword: '' };

    if (user?.password && !formData.currentPassword) {
      next.currentPassword = 'requiredCurrent';
      ok = false;
    }
    if (!formData.newPassword) {
      next.newPassword = 'requiredNew';
      ok = false;
    }
    if (user?.password) {
      if (!formData.confirmPassword) {
        next.confirmPassword = 'requiredConfirm';
        ok = false;
      } else if (formData.newPassword !== formData.confirmPassword) {
        next.confirmPassword = 'notMatch';
        ok = false;
      }
    }

    setErrors(next);
    return ok;
  };

  const handleChangePassword = async () => {
    if (!validateForm()) return;

    const payload: UpdatePasswordRequest = user?.password
      ? { old_password: formData.currentPassword, new_password: formData.newPassword }
      : { old_password: null, new_password: formData.newPassword };

    setLoading(true);
    const res = await userService.updatePassword(user?.id ?? 0, payload);

    if (res.success) {
      toastRef.current?.show({
        severity: 'success',
        summary: t('toast.success'),
        detail: t('security.password.updated'), // nhớ thêm key này ở file JSON
        life: 3000,
      });

      const updated: LoginResponse = { ...(user as LoginResponse), password: true };
      setUser(updated);
      setVisible(false);
    } else {
      toastRef.current?.show({
        severity: 'error',
        summary: t('toast.error'),
        detail: res.message || t('security.changeDialog.errors.generic'),
        life: 3000,
      });
    }
    setLoading(false);
  };

  const footer = (
    <div className="flex justify-end gap-3 mt-6">
      <Button
        label={t('security.changeDialog.cancelBtn')}
        className="p-button-outlined"
        onClick={() => setVisible(false)}
        disabled={loading}
      />
      <Button
        label={t('security.changeDialog.updateBtn')}
        className="p-button-success"
        onClick={handleChangePassword}
        disabled={loading}
      />
    </div>
  );

  return (
    <Dialog
      header={t('security.changeDialog.title')}
      visible={visible}
      onHide={() => setVisible(false)}
      style={{ width: '100%', maxWidth: 500 }}
      draggable={false}
      blockScroll
      modal
    >
      <div className="flex flex-col gap-5">
        {/* Current password (nếu account đã có password) */}
        {user?.password && (
          <div className="flex flex-col gap-2">
            <label className="font-medium">{t('security.changeDialog.currentLabel')}</label>
            <div className="relative">
              <input
                type={showPassword.current ? 'text' : 'password'}
                value={formData.currentPassword}
                onChange={e => handleChange('currentPassword', e.target.value)}
                className={`w-full border p-2 rounded outline-none transition-all ${
                  errors.currentPassword
                    ? 'border-red-500 focus:ring-2 focus:ring-red-500'
                    : 'border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500'
                }`}
                placeholder={t('security.changeDialog.currentPlaceholder')}
              />
              <i
                className={`pi ${showPassword.current ? 'pi-eye-slash' : 'pi-eye'} absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500`}
                onClick={() => setShowPassword(p => ({ ...p, current: !p.current }))}
              />
            </div>
            {!!errors.currentPassword && (
              <span className="text-sm text-red-500">
                {t(`security.changeDialog.errors.${errors.currentPassword}`)}
              </span>
            )}
          </div>
        )}

        {/* New password */}
        <div className="flex flex-col gap-2">
          <label className="font-medium">{t('security.changeDialog.newLabel')}</label>
          <div className="relative">
            <input
              type={showPassword.new ? 'text' : 'password'}
              value={formData.newPassword}
              onChange={e => handleChange('newPassword', e.target.value)}
              className={`w-full border p-2 rounded outline-none transition-all ${
                errors.newPassword
                  ? 'border-red-500 focus:ring-2 focus:ring-red-500'
                  : 'border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500'
              }`}
              placeholder={t('security.changeDialog.newPlaceholder')}
            />
            <i
              className={`pi ${showPassword.new ? 'pi-eye-slash' : 'pi-eye'} absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500`}
              onClick={() => setShowPassword(p => ({ ...p, new: !p.new }))}
            />
          </div>
          {!!errors.newPassword && (
            <span className="text-sm text-red-500">
              {t(`security.changeDialog.errors.${errors.newPassword}`)}
            </span>
          )}
        </div>

        {/* Confirm (khi có current) */}
        {user?.password && (
          <div className="flex flex-col gap-2">
            <label className="font-medium">{t('security.changeDialog.confirmLabel')}</label>
            <div className="relative">
              <input
                type={showPassword.confirm ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={e => handleChange('confirmPassword', e.target.value)}
                className={`w-full border p-2 rounded outline-none transition-all ${
                  errors.confirmPassword
                    ? 'border-red-500 focus:ring-2 focus:ring-red-500'
                    : 'border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500'
                }`}
                placeholder={t('security.changeDialog.confirmPlaceholder')}
              />
              <i
                className={`pi ${showPassword.confirm ? 'pi-eye-slash' : 'pi-eye'} absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500`}
                onClick={() => setShowPassword(p => ({ ...p, confirm: !p.confirm }))}
              />
            </div>
            {!!errors.confirmPassword && (
              <span className="text-sm text-red-500">
                {t(`security.changeDialog.errors.${errors.confirmPassword}`)}
              </span>
            )}
          </div>
        )}
      </div>

      {footer}
    </Dialog>
  );
};

export default ChangePasswordDialog;
