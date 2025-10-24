import { Button } from 'primereact/button';
import { useTranslation } from 'react-i18next';

const SocialLogin = () => {
  const { t } = useTranslation('auth'); // Sử dụng namespace 'auth'

  const handleGoogleLogin = () => {
    window.location.href = `${import.meta.env.VITE_API_BASE_URL}/auth/google/login`;
  };

  return (
    <div className="space-y-3 mb-6">
      <Button
        // Dịch: Đăng nhập với Google -> auth.login.social.google
        label={t('login.social.google')}
        onClick={handleGoogleLogin}
        icon="pi pi-google"
        className="w-full justify-start text-xs md:text-base gap-3 px-4 py-3 rounded-lg bg-white text-gray-700 border border-gray-300 hover:bg-gray-100 transition-all duration-200"
        pt={{
          icon: { className: 'text-xl' },
        }}
      />
      <Button
        // Dịch: Đăng nhập với Facebook -> auth.login.social.facebook
        label={t('login.social.facebook')}
        icon="pi pi-facebook"
        className="w-full justify-start text-xs md:text-base gap-3 px-4 py-3 rounded-lg bg-[#1877F2] text-white hover:bg-[#1459c8] transition-all duration-200"
        pt={{
          icon: { className: 'text-xl' },
        }}
      />
      <Button
        // Dịch: Đăng nhập với GitHub -> auth.login.social.github
        label={t('login.social.github')}
        icon="pi pi-github"
        className="w-full justify-start text-xs md:text-base gap-3 px-4 py-3 rounded-lg bg-gray-900 text-white hover:bg-black transition-all duration-200"
        pt={{
          icon: { className: 'text-xl' },
        }}
      />
    </div>
  );
};

export default SocialLogin;
