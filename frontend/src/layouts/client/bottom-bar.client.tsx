import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/auth.store';
import { Avatar } from 'primereact/avatar';
import { getDefaultAvatar } from '../../common/helpers/get-default-avatar';
import { useTranslation } from 'react-i18next';
import { useMemo } from 'react';

const BottomBar = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { isAuth, user } = useAuthStore();
  const { t } = useTranslation('header');

  const items = useMemo(
    () => [
      {
        key: 'showtimes',
        label: t('bottomBar.showtimes', 'Lịch chiếu'),
        icon: <i className="pi pi-calendar-minus text-[20px]" aria-hidden />,
        path: '/showtimes',
      },
      {
        key: 'movies',
        label: t('bottomBar.movies', 'Phim điện ảnh'),
        icon: <i className="pi pi-video text-[20px]" aria-hidden />,
        path: '/movie',
      },
      {
        key: 'order',
        label: t('userMenu.history'),
        icon: <i className="pi pi-history text-[20px]" aria-hidden />,
        path: '/account/history',
      },
    ],
    [t]
  );

  const go = (path: string) => navigate(path);

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-[#663399] text-white shadow-md px-2 py-2 md:hidden">
      <nav className="flex justify-between" aria-label="Bottom navigation">
        {items.map(item => {
          const isActive = pathname === item.path || pathname.startsWith(item.path + '/');
          return (
            <button
              key={item.key}
              onClick={() => go(item.path)}
              className={`flex flex-col items-center flex-1 text-xs transition-all duration-200 cursor-pointer ${
                isActive ? 'text-yellow-300 scale-110 font-semibold' : 'text-white'
              }`}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
              type="button"
            >
              <span className="text-lg">{item.icon}</span>
              <span className="mt-1 ">{item.label}</span>
            </button>
          );
        })}

        {/* Tài khoản / Đăng nhập */}
        <button
          onClick={() => (isAuth ? navigate('/account/profile') : navigate('/auth/login'))}
          className={`flex flex-col items-center flex-1 text-xs transition-all duration-200 cursor-pointer ${
            pathname.startsWith('/account') || pathname.startsWith('/auth/login')
              ? 'text-yellow-300 scale-110 font-semibold'
              : 'text-white'
          }`}
          aria-label={
            isAuth ? t('bottomBar.account', 'Tài khoản') : t('bottomBar.login', 'Đăng nhập')
          }
          type="button"
        >
          {isAuth ? (
            <Avatar
              image={user?.avatar || undefined}
              label={getDefaultAvatar(user?.full_name ?? '')}
              shape="circle"
              className="w-7 h-7 bg-transparent border border-white"
            />
          ) : (
            <i className="pi pi-user text-[20px]" aria-hidden />
          )}
          <span className="mt-1">
            {isAuth ? t('bottomBar.account', 'Tài khoản') : t('bottomBar.login', 'Đăng nhập')}
          </span>
        </button>
      </nav>
    </div>
  );
};

export default BottomBar;
