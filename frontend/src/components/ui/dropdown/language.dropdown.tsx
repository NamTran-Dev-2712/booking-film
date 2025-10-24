import { useEffect, useRef, useState } from 'react';
import { Button } from 'primereact/button';
import Flag from 'react-world-flags';
import { useLanguage } from '../../../hooks/use-language';

type Lang = 'vi' | 'en';

const languageMap: Record<Lang, { label: string; code: string }> = {
  vi: { label: 'Tiếng Việt', code: 'VN' },
  en: { label: 'English', code: 'US' },
};

export default function LanguageDropdown() {
  const [open, setOpen] = useState(false);
  const { lang, setLang, supported } = useLanguage();
  const ref = useRef<HTMLDivElement>(null);

  const handleChange = async (next: Lang) => {
    await setLang(next);
    setOpen(false);
  };

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!open) return;
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div ref={ref} className="relative">
      <Button
        type="button"
        onClick={() => setOpen(p => !p)}
        className="border min-w-35 border-white/80 text-white bg-transparent hover:bg-slate-700 px-3 py-2 text-sm rounded-full font-medium transition-all duration-200"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Language"
      >
        <div className="flex items-center gap-2">
          <Flag
            code={languageMap[lang as Lang].code}
            style={{ width: 25, height: 25, borderRadius: '9999px' }}
          />
          <span>{languageMap[lang as Lang].label}</span>
        </div>
      </Button>

      {open && (
        <div
          role="listbox"
          className="absolute right-0 mt-2 w-44 bg-white text-slate-800 shadow-xl border border-slate-200 rounded-xl z-50 py-1"
        >
          {supported.map(l => (
            <button
              key={l}
              role="option"
              aria-selected={l === lang}
              onClick={() => handleChange(l as Lang)}
              className={`w-full text-left px-3 py-2 rounded-md hover:bg-slate-100 flex items-center gap-2 ${
                l === lang ? 'bg-slate-100' : ''
              }`}
              type="button"
            >
              <Flag
                code={languageMap[l as Lang].code}
                style={{ width: 25, height: 25, borderRadius: '9999px' }}
              />
              <span>{languageMap[l as Lang].label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
