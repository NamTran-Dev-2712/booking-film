import { useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useCinemaQuery } from '../../../hooks/use-cinema.query';
import { CinemaOrderBy } from '../../../common/constants/cinema.constant';
import { useTranslation } from 'react-i18next';

const HeaderNav = () => {
  const navigate = useNavigate();
  const { t } = useTranslation('header');

  const [showDropdown, setShowDropdown] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { data: cinema } = useCinemaQuery({
    page: 1,
    limit: 10,
    orderBy: CinemaOrderBy.LATEST,
  });

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setShowDropdown(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setShowDropdown(false);
    }, 150);
  };

  const leftItems = [
    {
      label: t('quick.pickCinema'), // "Chọn rạp"
      icon: <i className="pi pi-map-marker" />,
      isDropdown: true,
    },
    {
      label: t('quick.showtimes'), // "Lịch chiếu"
      icon: <i className="pi pi-calendar-minus" />,
      path: '/showtimes',
    },
  ];

  const rightItems = [
    { label: t('nav.movies'), path: '/movie' }, // "Phim điện ảnh"
    { label: t('nav.actors'), path: 'cinematic/actor' }, // "Diễn viên"
    { label: t('nav.directors'), path: '/cinematic/director' }, // "Đạo diễn"
    { label: t('nav.about'), path: '/introduce' }, // "Giới thiệu"
  ];

  return (
    <div className="hidden md:block relative bg-slate-900 border-t border-t-gray-500 text-white px-4 lg:px-0 py-4 z-10">
      <div className="max-w-screen-xl mx-auto relative">
        <div className="flex justify-between items-center text-sm font-medium">
          {/* Left items */}
          <div className="flex items-center gap-6">
            {leftItems.map((item, idx) =>
              item.isDropdown ? (
                <div key={idx} className="relative">
                  {/* Trigger */}
                  <div
                    className="flex items-center gap-1 cursor-pointer hover:text-yellow-400"
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                  >
                    {item.icon}
                    {item.label}
                  </div>
                </div>
              ) : (
                <div
                  key={idx}
                  className="flex items-center gap-1 cursor-pointer hover:text-yellow-400"
                  onClick={() => navigate(item.path || '/')}
                >
                  {item.icon}
                  {item.label}
                </div>
              )
            )}
          </div>

          {/* Right items */}
          <div className="flex items-center gap-6">
            {rightItems.map((item, idx) => (
              <div
                key={idx}
                className="cursor-pointer hover:text-yellow-400"
                onClick={() => navigate(item.path)}
              >
                {item.label}
              </div>
            ))}
          </div>
        </div>

        {/* Dropdown */}
        {showDropdown && (
          <div
            className="absolute left-0 top-full w-full mt-3 z-50 border border-amber-50 rounded-md shadow-md"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            <div className="max-w-screen-xl mx-auto bg-slate-800 py-6 px-6 rounded-lg  shadow-lg grid grid-cols-2 lg:grid-cols-3 gap-4">
              {cinema?.cinemas.map((theater, i) => (
                <div
                  key={i}
                  className="hover:text-yellow-400 cursor-pointer py-1"
                  onClick={() => {
                    setShowDropdown(false);
                  }}
                >
                  <NavLink to={`/theater/${theater.slug}`}>{theater.name}</NavLink>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HeaderNav;
