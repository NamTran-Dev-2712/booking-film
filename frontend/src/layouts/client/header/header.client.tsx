import { IconField } from 'primereact/iconfield';
import HeaderNav from './nav.header';
import { HeaderTop } from './top.header';
import { InputText } from 'primereact/inputtext';
import { InputIcon } from 'primereact/inputicon';
import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export const Header = () => {
  const [searchValue, setSearchValue] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const { t } = useTranslation('header');

  const navigate = useNavigate();

  const goSearch = useCallback(() => {
    const kw = searchValue.trim();
    if (!kw) return;
    const qs = new URLSearchParams({ keyword: kw }).toString();
    navigate(`/search?${qs}`);
    setShowSearch(false);
  }, [navigate, searchValue]);
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-slate-900 text-white">
      <div className="w-full max-w-7xl mx-auto">
        {/* Top Header */}
        <HeaderTop
          searchValue={searchValue}
          setSearchValue={setSearchValue}
          onToggleSearch={() => setShowSearch(prev => !prev)}
          onSubmitSearch={goSearch}
        />

        {/* Navigation */}
        <HeaderNav />

        {showSearch && (
          <div className="px-4 py-3 custom-search:hidden">
            <form
              className="w-full"
              onSubmit={e => {
                e.preventDefault();
                goSearch();
              }}
            >
              <IconField iconPosition="right" className="w-full">
                <InputText
                  value={searchValue}
                  onChange={e => setSearchValue(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className="w-full rounded-md bg-white text-slate-800 placeholder-slate-400 text-sm px-4 py-2 pr-10 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#663399] transition-all duration-200"
                />
                <InputIcon
                  className="pi pi-search text-slate-500 text-base cursor-pointer"
                  onClick={goSearch}
                />
              </IconField>
            </form>
          </div>
        )}
      </div>
    </header>
  );
};
