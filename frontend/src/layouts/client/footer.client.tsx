import { NavLink } from 'react-router-dom';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useCinemaQuery } from '../../hooks/use-cinema.query';
import { CinemaOrderBy } from '../../common/constants/cinema.constant';
import Logo from '../../components/ui/logo';
import LanguageDropdown from '../../components/ui/dropdown/language.dropdown';

// NOTE: All visible text now comes from i18n. UI / classes unchanged.

const Footer = () => {
  const { t } = useTranslation('footer');

  const { data: cinemas } = useCinemaQuery({
    page: 1,
    limit: 999,
    orderBy: CinemaOrderBy.LATEST,
  });

  // Build the static link groups using translations
  const footerLinks = useMemo(
    () => [
      {
        title: t('sections.account.title'),
        sub: [
          { label: t('sections.account.login'), slug: '/auth/login' },
          { label: t('sections.account.register'), slug: '/auth/register' },
        ],
      },
      {
        title: t('sections.watch.title'),
        sub: [
          { label: t('sections.watch.now'), slug: '/movie/showing' },
          { label: t('sections.watch.coming'), slug: '/movie/coming' },
          { label: t('sections.watch.all'), slug: '/movie' },
        ],
      },
      {
        title: t('sections.about.title'),
        sub: [{ label: t('sections.about.intro'), slug: '/introduce' }],
      },
    ],
    [t]
  );

  // Fallback theaters list if API returns nothing
  const theaterFallback = useMemo(
    () => [
      { name: t('sections.theaters.sample1'), slug: '#' },
      { name: t('sections.theaters.sample2'), slug: '#' },
      { name: t('sections.theaters.sample3'), slug: '#' },
    ],
    [t]
  );

  const theaters = cinemas?.cinemas?.length ? cinemas.cinemas : theaterFallback;

  return (
    <footer className="mb-5 md:mb-0 bg-gradient-to-r from-[#663399] to-[#1B0A89] text-white text-sm ">
      <div className="max-w-7xl mx-auto py-10 grid grid-cols-1 md:grid-cols-6 gap-6 text-center md:text-left">
        {/* Logo + Action */}
        <div className="col-span-1 md:col-span-2 flex flex-col items-center md:items-start gap-4">
          <Logo size="lg" />
          <span className="text-xl italic">{t('tagline')}</span>

          <div className="mt-2 flex items-center justify-center md:justify-start gap-3">
            {[
              { icon: 'pi pi-tiktok', color: 'text-black hover:text-pink-600' },
              { icon: 'pi pi-facebook', color: 'text-blue-600 hover:text-blue-800' },
              { icon: 'pi pi-github', color: 'text-gray-700 hover:text-black' },
            ].map((item, idx) => (
              <div
                key={idx}
                className={`w-9 h-9 rounded-full flex items-center justify-center bg-white shadow-md cursor-pointer transition-transform transform hover:scale-110 ${item.color}`}
              >
                <i className={`${item.icon} text-xl`} />
              </div>
            ))}
          </div>

          <div className="mt-2 flex items-center justify-center md:justify-start gap-2">
            <span>{t('language.label')}</span>
            {/* Language Switcher (custom dropdown) */}
            <LanguageDropdown />
          </div>
        </div>

        {/* Dynamic Footer Columns */}
        {footerLinks.map((section, idx) => (
          <div key={idx} className="w-full flex flex-col items-center md:items-start">
            <h4 className="font-bold text-lg mb-3">{section.title}</h4>
            <ul className="space-y-2">
              {section.sub.map((item, i) => (
                <li key={i}>
                  <NavLink
                    to={item.slug}
                    className="hover:text-amber-300 transition-colors block text-base"
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}

        {/* Theater */}
        <div className="hidden md:flex flex-col items-center md:items-start">
          <h4 className="font-bold text-lg mb-3">{t('sections.theaters.title')}</h4>
          <ul className="space-y-2">
            {theaters?.map((item, idx) => (
              <li key={idx}>
                <NavLink
                  to={item.slug ?? '#'}
                  className="hover:text-amber-300 transition-colors block text-base"
                >
                  {item.name}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom Info */}
      <div className="border-t border-white/20 py-4 text-center text-xs px-4 pb-14 md:pb-6">
        <p>{t('copyright')}</p>

        {/* Dev credit */}
        <p className="mt-1 text-[13px] text-gray-200 italic">{t('credit')}</p>

        <div className="flex flex-col md:flex-row justify-center items-center gap-2 mt-2">
          {/* These could be added to i18n later if needed */}
          <a href="#" className="underline hover:text-cyan-300">
            Chính sách bảo mật
          </a>
          <a href="#" className="underline hover:text-cyan-300">
            Tin điện ảnh
          </a>
          <a href="#" className="underline hover:text-cyan-300">
            Hỏi và đáp
          </a>
        </div>

        <p className="mt-2 leading-5">
          CÔNG TY CỔ PHẦN GIẢI TRÍ PHÁT HÀNH PHIM - RẠP CHIẾU PHIM NGÔI SAO <br />
          ĐỊA CHỈ: 135 HAI BÀ TRƯNG, PHƯỜNG SÀI GÒN, TP.HCM <br />
          GIẤY CNĐKDN SỐ: 0312742744, ĐĂNG KÝ LẦN ĐẦU NGÀY 18/04/2014, ĐĂNG KÝ THAY ĐỔI LẦN THỨ 2
          NGÀY 15/09/2014, CẤP BỞI SỞ KH&ĐT TP.HCM
        </p>
      </div>
    </footer>
  );
};

export default Footer;
