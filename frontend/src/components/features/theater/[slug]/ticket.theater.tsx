import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ticketService } from '../../../../services/tickets/ticket.service';
import type { CinemaResponse } from '../../../../services/cinema/dto/get-cinema.response';
import { MovieType } from '../../../../common/constants/movie.constant';
import type { TicketResponse } from '../../../../services/tickets/dto/get-ticket.response';
import TicketPriceSkeleton from '../../../skeletons/ticket/ticket.skeleton';
import { useTranslation } from 'react-i18next';

type Day = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';

const DAY_ORDER: Day[] = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
];

// ---- Layout anti-jump constants (khóa chiều cao tối thiểu) ----
const ROW_H = 52; // ước lượng chiều cao mỗi hàng
const HEADER_H = 56; // chiều cao header bảng
const NOTES_H = 120; // khối ghi chú bên dưới
const MIN_ROWS = 7; // tối thiểu 7 hàng
const CONTENT_MIN_H = HEADER_H + ROW_H * MIN_ROWS + NOTES_H; // chiều cao tối thiểu

function normalizeMovieType(v?: string) {
  if (!v) return undefined;
  if (v === 'TWO_D_MOVIE') return '2D';
  if (v === 'THREE_D_MOVIE') return '3D';
  return v.toUpperCase();
}

export default function TicketPrice({ cinema }: { cinema: CinemaResponse }) {
  const { t } = useTranslation('cinema');

  // Tabs (label i18n)
  const tabs = useMemo(
    () => [
      { label: t('pricing.formatTabs.twoD'), key: '2D' as const },
      { label: t('pricing.formatTabs.threeD'), key: '3D' as const },
    ],
    [t]
  );

  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]['key']>('2D');
  const [loading, setLoading] = useState(false);
  const [tickets, setTickets] = useState<TicketResponse[]>([]);

  // Label ngày theo i18n
  const DAY_LABELS: Record<Day, string> = useMemo(
    () => ({
      MONDAY: t('pricing.table.weekdays.mon'),
      TUESDAY: t('pricing.table.weekdays.tue'),
      WEDNESDAY: t('pricing.table.weekdays.wed'),
      THURSDAY: t('pricing.table.weekdays.thu'),
      FRIDAY: t('pricing.table.weekdays.fri'),
      SATURDAY: t('pricing.table.weekdays.sat'),
      SUNDAY: t('pricing.table.weekdays.sun'),
    }),
    [t]
  );

  // Fetch vé của rạp (giữ dữ liệu cũ khi loading để tránh nháy)
  useEffect(() => {
    let ignore = false;
    (async () => {
      if (!cinema?.id) return;
      setLoading(true);

      const res = await ticketService.getTicket({
        limit: 999,
        page: 1,
        cinemaId: cinema.id,
        movieType: activeTab === '2D' ? MovieType.TWO_D_MOVIE : MovieType.THREE_D_MOVIE,
      });

      if (ignore) return;
      if (res?.success && res.data) {
        setTickets(res.data.tickets);
      } else {
        console.warn(res?.message ?? 'Error while loading ticket price table');
        // KHÔNG xóa tickets cũ để UI không "trắng" → không nhảy footer
      }
      setLoading(false);
    })();
    return () => {
      ignore = true;
    };
  }, [cinema?.id, activeTab]);

  // Lọc theo 2D/3D
  const ticketsByType = useMemo(
    () => tickets.filter(ti => normalizeMovieType(ti.movieType) === activeTab),
    [tickets, activeTab]
  );

  // Danh sách cột = tên các loại vé
  const ticketColumns = useMemo(
    () => Array.from(new Set(ticketsByType.map(ti => ti.name))),
    [ticketsByType]
  );

  // map {day -> {ticketName -> price}}
  const dayToPrices = useMemo(() => {
    const map: Record<string, Record<string, string>> = {};
    DAY_ORDER.forEach(d => (map[d] = {}));

    for (const ti of ticketsByType) {
      const priceNum = typeof ti.price === 'string' ? Number(ti.price) : (ti.price ?? 0);
      const priceStr = Number.isFinite(priceNum)
        ? priceNum.toLocaleString('vi-VN')
        : String(ti.price);

      for (const day of DAY_ORDER) {
        map[day][ti.name] = priceStr;
      }
    }
    return map;
  }, [ticketsByType]);

  return (
    <div className="w-full text-white">
      {/* Title */}
      <div className="text-center my-10">
        <h1 className="text-xl md:text-2xl lg:text-4xl font-title uppercase tracking-wide">
          {t('pricing.title')}
        </h1>
        <p className="text-white/70 mt-2 text-sm">
          {t('pricing.applyAt', { cinema: cinema.name })}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex justify-center">
        <div className="inline-flex rounded-full bg-white/10 p-1 shadow-inner">
          {tabs.map(tab => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={[
                  'px-5 py-2 cursor-pointer rounded-full text-sm md:text-base font-semibold transition',
                  active ? 'bg-yellow-400 text-slate-900 shadow' : 'text-white hover:bg-white/10',
                ].join(' ')}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8 relative" style={{ minHeight: CONTENT_MIN_H }}>
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <TicketPriceSkeleton rows={MIN_ROWS} cols={Math.max(2, ticketColumns.length || 2)} />
            </motion.div>
          ) : ticketsByType.length > 0 ? (
            <motion.div
              key={activeTab}
              initial={false}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-x-auto relative"
            >
              {/* Bảng + ghi chú */}
              <div
                className="min-w-full my-5 md:my-10 rounded-xl border border-white/10 bg-gradient-to-br from-indigo-950/60 via-slate-900/60 to-blue-950/60 shadow-2xl backdrop-blur relative"
                style={{ minHeight: CONTENT_MIN_H }}
              >
                <table className="w-full border-collapse text-[10px] md:text-base">
                  <thead>
                    <tr className="bg-white/5" style={{ height: HEADER_H }}>
                      <th className="sticky left-0 bg-white/5 p-2 md:p-4 text-left font-semibold">
                        {t('pricing.table.day')}
                      </th>
                      {ticketColumns.map(name => (
                        <th key={name} className="p-2 md:p-4">
                          <span className="inline-flex items-center gap-2 rounded-full md:bg-white/10 md:px-3 md:py-1">
                            <span className="h-2 w-2 rounded-full bg-yellow-400" />
                            {name}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {DAY_ORDER.map(day => (
                      <tr key={day} className="hover:bg-white/5" style={{ height: ROW_H }}>
                        <td className="sticky left-0 bg-white/5 px-4 py-3 font-medium">
                          {DAY_LABELS[day]}
                        </td>
                        {ticketColumns.map(name => (
                          <td key={name} className="px-4 py-3 text-center">
                            <span className="rounded-md bg-yellow-400/15 px-2 py-1 font-semibold text-yellow-300">
                              {t('pricing.table.priceChip', { price: dayToPrices[day][name] })}
                            </span>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Notes */}
                <div className="px-4 py-5 text-xs md:text-sm text-white/80 leading-relaxed">
                  <p className="mb-2 font-semibold">{t('pricing.notes.title')}</p>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>{t('pricing.notes.items.0')}</li>
                    <li>{t('pricing.notes.items.1')}</li>
                    <li>{t('pricing.notes.items.2')}</li>
                  </ul>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="grid place-items-center text-center text-yellow-300"
              style={{ minHeight: CONTENT_MIN_H }}
            >
              {t('pricing.emptyByFormat', {
                format: activeTab,
                defaultValue: `No prices configured for ${activeTab} yet.`,
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
