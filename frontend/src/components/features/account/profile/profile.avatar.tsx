import { useRef, useState } from 'react';
import { Card } from 'primereact/card';
import { Avatar } from 'primereact/avatar';
import { FileUpload, type FileUploadSelectEvent } from 'primereact/fileupload';
import { useTranslation } from 'react-i18next';

import { useAuthStore } from '../../../../stores/auth.store';
import { userService } from '../../../../services/user/user.service';
import type { LoginResponse } from '../../../../services/auth/dto/login.response';
import { useToast } from '../../../../hooks/use-toast';

const ProfileAvatar = () => {
  const { t } = useTranslation('profile');
  const { user, setUser } = useAuthStore();
  const toastRef = useToast();

  const [loading, setLoading] = useState(false);
  const fileUploadRef = useRef<FileUpload>(null);

  const handleUpload = async (event: FileUploadSelectEvent) => {
    const file = event.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('avatar', file);

    setLoading(true);
    const res = await userService.updateAvatarUser(user ? user.id : 0, formData);

    if (res.success && res.data && user) {
      const updatedUser: LoginResponse = { ...user, avatar: res.data.avatar };
      setUser(updatedUser);

      toastRef.current?.show({
        severity: 'success',
        summary: t('toast.success'),
        detail: t('avatar.success'),
        life: 2200,
      });
    } else {
      toastRef.current?.show({
        severity: 'error',
        summary: t('toast.error'),
        detail: t('avatar.error'),
        life: 3000,
      });
    }

    setLoading(false);
    fileUploadRef.current?.clear();
  };

  return (
    <div className="w-full md:px-4 py-10">
      <Card
        className="
          w-full mx-auto rounded-3xl overflow-hidden
          border border-white/10
          bg-slate-900/70 dark:bg-slate-900/70  /* đồng nhất trên dark */
          backdrop-blur-xl shadow-[0_24px_80px_-24px_rgba(0,0,0,0.65)]
        "
      >
        {/* Header gradient */}
        <div
          className="
            relative mx-6 mt-6 px-6 py-6 md:px-8 md:py-8
            bg-gradient-to-r from-indigo-600/30 via-fuchsia-500/25 to-cyan-500/30
            border-b border-white/10
          "
        >
          <h2 className="text-lg md:text-xl font-semibold flex items-center gap-2 text-white">
            <span
              className="
                h-10 w-10 rounded-xl grid place-items-center
                bg-indigo-500/35 text-white ring-1 ring-inset ring-white/20
              "
            >
              <i className="pi pi-user text-lg" />
            </span>
            {t('avatar.title')}
          </h2>
          <p className="mt-1 text-xs md:text-sm text-slate-200">{t('pageSubtitle')}</p>
        </div>

        {/* Body */}
        <div className="flex flex-col items-center text-center p-6 md:p-8">
          {/* Avatar */}
          <div className="relative mb-6">
            <span className="absolute -inset-1 rounded-full bg-gradient-to-tr from-indigo-400/30 via-fuchsia-400/25 to-cyan-400/30 blur-md" />
            <Avatar
              image={user?.avatar || 'https://randomuser.me/api/portraits/women/65.jpg'}
              shape="circle"
              size="xlarge"
              className="relative w-32 h-32 ring-4 ring-white/15"
            />
          </div>

          {/* Upload */}
          <FileUpload
            mode="basic"
            accept="image/*"
            maxFileSize={2 * 1024 * 1024}
            className="
              mb-3
              [&>span.p-button]:!rounded-full
              [&>span.p-button]:!px-5
              [&>span.p-button]:!py-2
              [&>span.p-button]:border
              [&>span.p-button]:border-indigo-300/70
              [&>span.p-button]:text-indigo-200
              [&>span.p-button:hover]:!bg-indigo-300/15
              [&>span.p-button:hover]:!border-indigo-300
              [&>span.p-button:focus]:!ring-2
              [&>span.p-button:focus]:!ring-indigo-300/60
              [&>span.p-button:focus]:!ring-offset-2
              [&>span.p-button:focus]:!ring-offset-slate-900
            "
            chooseLabel={loading ? t('avatar.uploading') : t('avatar.uploadBtn')}
            onSelect={handleUpload}
            disabled={loading}
            ref={fileUploadRef}
          />

          {/* Hint */}
          <span className="text-sm text-slate-300">{t('avatar.hint')}</span>
        </div>
      </Card>
    </div>
  );
};

export default ProfileAvatar;
