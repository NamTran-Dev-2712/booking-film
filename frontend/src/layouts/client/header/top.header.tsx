import { InputText } from 'primereact/inputtext';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { MobileItem } from './mobile-item.header';
import AuthButton from './auth.button';
import LanguageDropdown from '../../../components/ui/dropdown/language.dropdown';
import Logo from '../../../components/ui/logo';
import { useTranslation } from 'react-i18next';

interface HeaderTopProps {
  searchValue: string;
  setSearchValue: (value: string) => void;
  onToggleSearch: () => void;
  onSubmitSearch: () => void;
}

export const HeaderTop = ({
  searchValue,
  setSearchValue,
  onToggleSearch,
  onSubmitSearch,
}: HeaderTopProps) => {
  const { t } = useTranslation('header');

  return (
    <div className="w-full ">
      <div className="flex items-center justify-between gap-4">
        {/* Logo */}
        <Logo size="md" />

        {/* Search */}
        <div className="flex-1 max-w-xl flex justify-end">
          <div className="w-full hidden custom-search:block">
            <form
              onSubmit={e => {
                e.preventDefault();
                onSubmitSearch();
              }}
              className="w-full"
            >
              <IconField iconPosition="right" className="w-full">
                <InputText
                  value={searchValue}
                  onChange={e => setSearchValue(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  aria-label={t('searchPlaceholder')}
                  className="w-full rounded-full bg-white text-slate-800 placeholder-slate-400 text-sm px-4 py-2 pr-10 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#663399] transition-all duration-200"
                />
                <InputIcon
                  className="pi pi-search text-slate-500 text-base cursor-pointer"
                  onClick={onSubmitSearch}
                />
              </IconField>
            </form>
          </div>

          {/* Icon mở search mobile */}
          <div className="block custom-search:hidden">
            <button
              onClick={onToggleSearch}
              className="w-8 h-8 flex items-center justify-center rounded-full border border-white text-white hover:text-amber-300 cursor-pointer transition-colors duration-200"
              aria-label={t('searchPlaceholder')}
            >
              <InputIcon className="pi pi-search text-lg" />
            </button>
          </div>
        </div>

        {/* User + Language */}
        <div className="hidden md:flex items-center gap-2 flex-shrink-0 relative">
          <AuthButton />
          <LanguageDropdown />
        </div>

        {/* Mobile menu */}
        <MobileItem />
      </div>
    </div>
  );
};
