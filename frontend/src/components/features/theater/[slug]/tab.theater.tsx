import { useEffect, useState, useMemo } from 'react';
import NowShowing from './showing.theater';
import ComingSoon from './coming.theater';
import TicketPrice from './ticket.theater';
import { AnimatePresence, motion } from 'framer-motion';
import HeaderTheater from './header.theater';
import { useParams } from 'react-router-dom';
import type { CinemaResponse } from '../../../../services/cinema/dto/get-cinema.response';
import { cinemaService } from '../../../../services/cinema/cinema.service';
import { useTranslation } from 'react-i18next';
import { TabSkeleton } from '../../../skeletons/cinema/tab.skeleton';
import { HeaderSkeleton } from '../../../skeletons/cinema/header.skeleton';
import NotFoundDynamic from '../../../ui/card/not-found.car';

const CONTENT_MIN_H = 720;

const TabTheater = () => {
  const { t } = useTranslation('cinema');
  const [activeTab, setActiveTab] = useState<'now-showing' | 'coming-soon' | 'ticket-price'>(
    'now-showing'
  );

  const { slug } = useParams<{ slug: string }>();
  const [cinema, setCinema] = useState<CinemaResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const tabs = useMemo(
    () => [
      { label: t('tabs.nowShowing'), key: 'now-showing' as const },
      { label: t('tabs.comingSoon'), key: 'coming-soon' as const },
      { label: t('tabs.pricing'), key: 'ticket-price' as const },
    ],
    [t]
  );

  useEffect(() => {
    let ignore = false;
    (async () => {
      setLoading(true);
      setHasError(false);
      const res = await cinemaService.getCinemaDetailBySlug(slug ?? '');
      if (ignore) return;

      if (res.success) {
        setCinema(res.data ?? null);
        setHasError(!res.data);
      } else {
        setCinema(null);
        setHasError(true);
        console.log(res.message);
      }
      setLoading(false);
    })();

    return () => {
      ignore = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="w-full">
        <HeaderSkeleton />
        <div className="flex justify-center bg-gradient-to-bl from-purple-900 via-slate-900 to-blue-900">
          <div className="w-full max-w-4xl grid grid-cols-3 gap-2 p-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-10 rounded bg-white/10 animate-pulse" />
            ))}
          </div>
        </div>
        <div className="w-full mx-auto" style={{ minHeight: CONTENT_MIN_H }}>
          <TabSkeleton type="now" />
        </div>
      </div>
    );
  }

  if (!cinema || hasError) {
    return <NotFoundDynamic autoRedirectSeconds={6} />;
  }

  return (
    <div className="w-full">
      {/* Header */}
      <HeaderTheater cinema={cinema} />

      {/* Tab bar */}
      <div className="flex justify-center bg-gradient-to-bl from-purple-900 via-slate-900 to-blue-900">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-6 py-3 cursor-pointer w-1/3 font-title text-xs md:text-lg lg:text-xl uppercase transition-colors ${
              activeTab === tab.key ? 'text-yellow-400 border-b-4 border-yellow-400' : 'text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="w-full mx-auto" style={{ minHeight: CONTENT_MIN_H }}>
        <AnimatePresence mode="wait">
          {activeTab === 'now-showing' && (
            <motion.div
              key="now-showing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <NowShowing cinema={cinema} />
            </motion.div>
          )}

          {activeTab === 'coming-soon' && (
            <motion.div
              key="coming-soon"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <ComingSoon cinema={cinema} />
            </motion.div>
          )}

          {activeTab === 'ticket-price' && (
            <motion.div
              key="ticket-price"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <TicketPrice cinema={cinema} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default TabTheater;
