import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const Forbidden403 = () => {
  const { t } = useTranslation('common');
  const location = useLocation();
  const navigate = useNavigate();

  const from = location.state?.from?.pathname;

  const handleBack = () => {
    if (from) {
      navigate(from, { replace: true });
    } else if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/', { replace: true });
    }
  };

  return (
    <main className="grid min-h-full place-items-center bg-white px-6 py-24 sm:py-32 lg:px-8">
      <div className="text-center">
        <p className="text-base font-semibold text-red-600">403</p>

        <h1 className="mt-4 text-5xl font-semibold tracking-tight text-balance text-gray-900 sm:text-7xl">
          {t('forbidden.title')}
        </h1>

        <p className="mt-6 text-lg font-medium text-pretty text-gray-500 sm:text-xl/8">
          {t('forbidden.message')}
        </p>

        <p className="mt-2 text-sm text-gray-400">
          {t('forbidden.path', { path: location.pathname })}
        </p>

        <div className="mt-10 flex items-center justify-center gap-x-6">
          <Link
            to="/"
            className="rounded-md bg-red-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-red-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
          >
            {t('forbidden.home')}
          </Link>

          <button
            onClick={handleBack}
            className="text-sm font-semibold text-gray-900 cursor-pointer"
          >
            {t('forbidden.back')} <span aria-hidden="true">&rarr;</span>
          </button>
        </div>
      </div>
    </main>
  );
};

export default Forbidden403;
