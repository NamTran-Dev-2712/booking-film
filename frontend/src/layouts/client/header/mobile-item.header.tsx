import { useState } from 'react';
import { Sidebar } from 'primereact/sidebar';
import { NavLink, useNavigate } from 'react-router-dom';
import { authService } from '../../../services/auth/auth.service';
import { useCinemaQuery } from '../../../hooks/use-cinema.query';
import { CinemaOrderBy } from '../../../common/constants/cinema.constant';
import type { CinemaResponse } from '../../../services/cinema/dto/get-cinema.response';
import { useTranslation } from 'react-i18next';
import LanguageDropdown from '../../../components/ui/dropdown/language.dropdown';

export const MobileItem = () => {
  const { t } = useTranslation('header');
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const navigate = useNavigate();

  const { data } = useCinemaQuery({
    page: 1,
    limit: 10,
    orderBy: CinemaOrderBy.LATEST,
  });

  const cinemas = data?.cinemas ?? [];

  const handlePickCinema = (cinema: CinemaResponse) => {
    navigate(`/theater/${cinema.slug}`);
    setOpen(false);
  };

  const handleLogout = async () => {
    await authService.logout();
    setVisible(false);
    navigate('/');
  };

  // các item điều hướng lấy nhãn từ i18n
  const sidebarItems = [
    { label: t('nav.showtimes'), path: '/showtimes' },
    { label: t('nav.movies'), path: '/movie' },
    { label: t('nav.actors'), path: '/cinematic/actor' },
    { label: t('nav.directors'), path: '/cinematic/director' },
    { label: t('nav.about'), path: '/introduce' },
  ];

  return (
    <div className="flex md:hidden justify-between items-center gap-4 relative">
      {/* Chọn rạp */}
      <div className="relative">
        <button
          onClick={() => setOpen(prev => !prev)}
          className="flex items-center gap-3 border border-white px-2 md:px-4 py-2 rounded-full bg-[#663399] hover:bg-[#5a2e85] transition-all duration-150"
          aria-expanded={open}
          aria-haspopup="listbox"
        >
          <span className="text-yellow-300 font-bold text-[10px]">{t('mobile.pickCinema')}</span>
          <i className={`pi pi-chevron-${open ? 'up' : 'down'} text-yellow-300 text-sm`} />
        </button>

        {open && (
          <div
            className="absolute right-0 top-full mt-2 w-64 max-h-64 overflow-y-auto bg-white text-black rounded-lg shadow-xl z-50 border"
            role="listbox"
          >
            {cinemas.length === 0 && (
              <div className="px-4 py-2 text-sm text-gray-500">{t('mobile.noCinema')}</div>
            )}
            {cinemas.map(cinema => (
              <button
                key={cinema.id}
                onClick={() => handlePickCinema(cinema)}
                className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                role="option"
              >
                {cinema.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Icon menu mở sidebar */}
      <button
        onClick={() => setVisible(true)}
        className="w-10 h-10 flex items-center justify-center rounded-full border border-white bg-[#663399] text-white hover:text-yellow-300 transition"
        aria-label={t('mobile.openMenuAria')}
      >
        <i className="pi pi-bars text-lg" />
      </button>

      {/* Mobile Drawer */}
      <Sidebar
        visible={visible}
        onHide={() => setVisible(false)}
        position="left"
        className="w-72 p-0 bg-slate-900 text-white"
        header={<span className="text-xl font-semibold px-4 pt-3">{t('mobile.menuTitle')}</span>}
        dismissable
      >
        <div className="flex flex-col gap-1 px-4 py-4">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">
            {t('mobile.functions')}
          </h3>

          {sidebarItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setVisible(false)}
              className="group w-full flex items-center gap-3 px-3 py-2 rounded-lg text-slate-200 hover:bg-slate-700 hover:text-white transition-all duration-200"
            >
              <span className="text-base">{item.label}</span>
            </NavLink>
          ))}

          <button
            onClick={handleLogout}
            className="group flex items-center gap-3 px-3 py-2 rounded-lg text-red-500 hover:bg-red-500 hover:text-white font-semibold transition-all duration-200"
          >
            <span className="text-base">{t('mobile.logout')}</span>
          </button>
        </div>

        <div className="mt-auto px-4 py-3 border-t border-slate-700 text-xs text-slate-500">
          <LanguageDropdown />
        </div>
      </Sidebar>
    </div>
  );
};
