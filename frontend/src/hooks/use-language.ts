import { useCallback, useEffect, useMemo, useState } from 'react';
import i18n, { DEFAULT_LANG, SUPPORTED_LANGS } from '../config/i18n.config';

type Lang = (typeof SUPPORTED_LANGS)[number];

const isSupported = (lng: string): lng is Lang =>
  (SUPPORTED_LANGS as readonly string[]).includes(lng);

export function useLanguage() {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem('i18nextLng') ?? DEFAULT_LANG;
    return isSupported(saved) ? saved : DEFAULT_LANG;
  });

  const setLang = useCallback(async (lng: string) => {
    const next = isSupported(lng) ? lng : DEFAULT_LANG;
    if (next === i18n.language) return;

    await i18n.changeLanguage(next);
    localStorage.setItem('i18nextLng', next);

    document.documentElement.lang = next;
    document.documentElement.dir = 'ltr';
    setLangState(next);
  }, []);

  useEffect(() => {
    const handler = () => setLangState(i18n.language as Lang);
    i18n.on('languageChanged', handler);
    return () => i18n.off('languageChanged', handler);
  }, []);

  return useMemo(() => ({ lang, setLang, supported: SUPPORTED_LANGS }), [lang, setLang]);
}
