import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

type NotFoundDynamicProps = {
  autoRedirectSeconds?: number;
};

export default function NotFoundDynamic({ autoRedirectSeconds = 8 }: NotFoundDynamicProps) {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  const [seconds, setSeconds] = useState<number>(autoRedirectSeconds ?? 0);

  const fullPath = useMemo(() => (search ? `${pathname}${search}` : pathname), [pathname, search]);

  // Đếm ngược & điều hướng (nếu bật)
  useEffect(() => {
    if (!autoRedirectSeconds || autoRedirectSeconds <= 0) return;
    if (seconds <= 0) {
      navigate('/', { replace: true });
      return;
    }
    const id = setTimeout(() => setSeconds(s => s - 1), 1000);
    return () => clearTimeout(id);
  }, [seconds, autoRedirectSeconds, navigate]);

  return (
    <div className="min-h-[70vh] w-full flex items-center justify-center bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-950">
      <div className="max-w-xl w-full text-center px-6 py-10 text-white">
        {/* Icon / Illustration */}
        <div className="mx-auto mb-5 h-20 w-20 rounded-2xl bg-white/10 grid place-items-center">
          <i className="pi pi-compass text-3xl text-yellow-300" />
        </div>

        {/* Title */}
        <h1 className="text-2xl md:text-4xl font-title tracking-wider uppercase mb-3">
          {t('notFound.title')}
        </h1>

        {/* Message */}
        <p className="text-white/80 mb-2">{t('notFound.message')}</p>
        <p className="text-white/60 text-sm mb-6">{t('notFound.path', { path: fullPath })}</p>

        {/* Actions */}
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="cursor-pointer px-5 py-2 rounded-md border border-white/20 text-white/90 hover:bg-white/10 transition"
          >
            {t('notFound.back')}
          </button>
          <button
            onClick={() => navigate('/')}
            className="cursor-pointer px-5 py-2 rounded-md bg-yellow-400 text-slate-900 font-semibold hover:bg-yellow-300 transition"
          >
            {t('notFound.home')}
          </button>
        </div>

        {/* Auto-redirect hint */}
        {autoRedirectSeconds && autoRedirectSeconds > 0 && (
          <p className="mt-4 text-xs text-white/50">{t('notFound.auto', { seconds })}</p>
        )}
      </div>
    </div>
  );
}
