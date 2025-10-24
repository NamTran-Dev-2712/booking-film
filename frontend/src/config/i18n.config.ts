import i18n, { type Resource } from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

export const DEFAULT_LANG = 'vi';
export const SUPPORTED_LANGS = ['vi', 'en'] as const;

const files = import.meta.glob<{ default: unknown }>('../common/libs/i18n/*/**/*.json', {
  eager: true,
});

const resources: Resource = {};
const nsSet = new Set<string>();

type JsonDict = Record<string, unknown>;

for (const [path, mod] of Object.entries(files)) {
  const match = path.match(/i18n\/([^/]+)\/(?:[^/]+\/)?([^/]+)\.json$/);
  if (!match) continue;

  const [, lng, ns] = match;
  const data = (mod as { default: unknown }).default as JsonDict;

  if (!resources[lng]) resources[lng] = {};
  (resources[lng] as Record<string, unknown>)[ns] = data;
  nsSet.add(ns);
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: DEFAULT_LANG,
    supportedLngs: SUPPORTED_LANGS as unknown as string[],
    ns: Array.from(nsSet),
    defaultNS: 'common',
    interpolation: { escapeValue: false },
    detection: {
      order: ['querystring', 'localStorage', 'navigator'],
      lookupQuerystring: 'lng',
      caches: ['localStorage'],
    },
    react: { useSuspense: true },
  });

export default i18n;
