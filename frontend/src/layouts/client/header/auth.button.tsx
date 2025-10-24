import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../../stores/auth.store';
import { Avatar } from 'primereact/avatar';
import { useState, useRef, useEffect } from 'react';
import { authService } from '../../../services/auth/auth.service';
import { getDefaultAvatar } from '../../../common/helpers/get-default-avatar';
import { useTranslation } from 'react-i18next';

const AuthButton = () => {
  const { t } = useTranslation('header');
  const { user, isAuth } = useAuthStore();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleLogout = async () => {
    await authService.logout();
    navigate('/');
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return isAuth ? (
    <div className="relative" ref={dropdownRef}>
      <div
        className="flex items-center gap-2 cursor-pointer hover:text-amber-300 transition-colors duration-200"
        onClick={() => setOpen(prev => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t('userMenu.open')}
      >
        <Avatar
          image={user?.avatar || undefined}
          label={getDefaultAvatar(user?.full_name ?? '')}
          shape="circle"
          className="w-8 h-8 bg-transparent flex items-center justify-center rounded-full border border-white text-white hover:text-amber-300 cursor-pointer transition-colors duration-200"
        />
        <span className="hidden custom-login:block">{user?.full_name}</span>
      </div>

      {open && (
        <div
          className="absolute right-0 mt-2 w-48 bg-white shadow-lg rounded-lg overflow-hidden z-50"
          role="menu"
        >
          <button
            onClick={() => navigate('/account/profile')}
            className="block w-full cursor-pointer text-black text-left px-4 py-2 hover:bg-gray-100"
            role="menuitem"
          >
            <i className="pi pi-user mr-2" /> {t('userMenu.profile')}
          </button>
          <button
            onClick={() => navigate('/account/history')}
            className="block w-full cursor-pointer text-black text-left px-4 py-2 hover:bg-gray-100"
            role="menuitem"
          >
            <i className="pi pi-history mr-2" /> {t('userMenu.history')}
          </button>
          <button
            onClick={handleLogout}
            className="block w-full cursor-pointer text-left px-4 py-2 text-red-600 hover:bg-gray-100"
            role="menuitem"
          >
            <i className="pi pi-sign-out mr-2" /> {t('userMenu.logout')}
          </button>
        </div>
      )}
    </div>
  ) : (
    <NavLink to="/auth/login" aria-label={t('user.login')}>
      <div className="flex items-center gap-2 cursor-pointer hover:text-amber-300 transition-colors duration-200">
        <Avatar
          icon="pi pi-user"
          shape="circle"
          className="w-8 h-8 bg-transparent flex items-center justify-center rounded-full border border-white text-white hover:text-amber-300 cursor-pointer transition-colors duration-200"
        />
        <span className="hidden custom-login:block">{t('user.login')}</span>
      </div>
    </NavLink>
  );
};

export default AuthButton;
