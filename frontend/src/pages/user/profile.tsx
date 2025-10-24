import ProfileAvatar from '../../components/features/account/profile/profile.avatar';
import ProfileInfo from '../../components/features/account/profile/profile.info';
import ProfilePassword from '../../components/features/account/profile/profile.password';
import { useTranslation } from 'react-i18next';

const ProfilePage = () => {
  const { t } = useTranslation('profile'); // ns: profile

  return (
    <div className="w-full md:w-[80%] flex flex-col items-center justify-center gap-6 text-white py-8">
      {/* title */}
      <div className="flex flex-col items-center justify-center text-center">
        <span className="text-2xl font-bold tracking-wider">{t('pageTitle')}</span>
        <p>{t('pageSubtitle')}</p>
      </div>

      <div className="w-full flex flex-col items-center justify-center gap-3">
        <ProfileAvatar />
        <ProfileInfo />
        <ProfilePassword />
      </div>
    </div>
  );
};

export default ProfilePage;
