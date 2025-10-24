import type { Province } from '../../../../services/cinema/dto/get-cinema.response';
import { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { cinemaService } from '../../../../services/cinema/cinema.service';
import { DropdownSelector, type Option } from '../../../ui/dropdown/dropdown.menu';
import { scheduleService } from '../../../../services/schedule/schedule.service';
import { useLocation, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import 'dayjs/locale/vi';
import { motion } from 'framer-motion';
import { CinemaCard } from './showtime.card';
import { formatDay } from '../../../../common/helpers/convert-date';
import type { ScheduleByDay } from '../../../../services/schedule/dto/get-schedule.response';
import { useQueryClient } from '@tanstack/react-query';
import { ticketService } from '../../../../services/tickets/ticket.service';
import { snackService } from '../../../../services/snack/snack.service';
import { theaterService } from '../../../../services/theater/theater.service';
import { useTheaterState } from '../../../../stores/booking/theater.store';
import { CinemaCardSkeleton } from '../../../skeletons/showtime/ciena-card.skeleton';
import {
  purgeAndRevokeExceptMovie,
  useBookingStore,
  type CinemaBooking,
  type ShowtimeBooking,
} from '../../../../stores/booking/booking.store';
import { useTranslation } from 'react-i18next';

dayjs.locale('vi');

export type NavigateState = {
  cinema: {
    id: number;
    name: string;
    province: string;
  };
  schedule: {
    id: number;
    dateVn: string;
    releaseDateTime: Date;
  };
};

export const ShowtimeMovie = () => {
  const { t } = useTranslation('booking');

  const { slug } = useParams();
  const location = useLocation();
  const nav = location.state as NavigateState | undefined;
  const setShowtime = useBookingStore(s => s.setShowtime);
  const clearShowtime = useBookingStore(s => s.clearShowtimeExceptMovie);
  const setCinema = useBookingStore(s => s.setCinema);
  const qc = useQueryClient();

  // ===== Core states  =====
  const [selectedProvince, setSelectedProvince] = useState<Province['province']>(
    nav?.cinema?.province ?? ''
  );
  const [activeDate, setActiveDate] = useState<string | undefined>(
    nav?.schedule.dateVn ??
      (nav?.schedule?.releaseDateTime
        ? dayjs(nav.schedule.releaseDateTime).format('YYYY-MM-DD')
        : undefined)
  );
  const [activeCinemaId, setActiveCinemaId] = useState<number | null>(nav?.cinema.id ?? null);
  const [activeShowtimeId, setActiveShowtimeId] = useState<number | null>(nav?.schedule.id ?? null);
  const [openProvince, setOpenProvince] = useState(false);

  // server data
  const [province, setProvince] = useState<Province[]>([]);
  const [scheduleByDay, setScheduleByDay] = useState<ScheduleByDay[]>([]);
  const [loading, setLoading] = useState(false);

  // UI expand
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const toggleCinema = useCallback((id: number) => {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const provinceOptions: Option<string>[] = useMemo(
    () => province.map(p => ({ label: p.province.toUpperCase(), value: p.province })),
    [province]
  );

  // Day tabs
  const dayTabs = useMemo(
    () =>
      (scheduleByDay ?? []).map(d => {
        const m = dayjs(d.date);
        return {
          key: m.format('YYYY-MM-DD'),
          top: m.format('DD/MM'),
          sub: formatDay(m.format('dddd')),
          isToday: m.isSame(dayjs(), 'day'),
        };
      }),
    [scheduleByDay]
  );

  // activeIndex được tính từ activeDate
  const activeIndex = useMemo(() => {
    if (!activeDate) return 0;
    const idx = dayTabs.findIndex(ti => ti.key === activeDate);
    return idx >= 0 ? idx : 0;
  }, [dayTabs, activeDate]);

  // cinemas theo ngày đang active
  const cinemasToday = useMemo(() => {
    if (scheduleByDay.length === 0 || !activeDate) return [];
    const idx = scheduleByDay.findIndex(d => dayjs(d.date).format('YYYY-MM-DD') === activeDate);
    const bucket = idx >= 0 ? scheduleByDay[idx] : scheduleByDay[0];
    return bucket?.showtimes ?? [];
  }, [scheduleByDay, activeDate]);

  // ===== Effects =====

  // Fetch provinces
  useEffect(() => {
    (async () => {
      const res = await cinemaService.getCinemaProvince();
      if (res.success) {
        const list = res?.data?.province ?? [];
        setProvince(list);
        if (!selectedProvince && list.length > 0) {
          setSelectedProvince(list[0].province);
        }
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch showtime theo slug + province
  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    (async () => {
      const res = await scheduleService.getScheduleDayBySlugMovie(slug, {
        province: selectedProvince,
      });
      if (res.success) {
        const arr = res.data?.scheduleByDay ?? [];
        setScheduleByDay(arr);

        if (!activeDate && arr.length > 0) {
          const foundToday = arr.find(d => dayjs(d.date).isSame(dayjs(), 'day'));
          setActiveDate(
            (foundToday ? dayjs(foundToday.date) : dayjs(arr[0].date)).format('YYYY-MM-DD')
          );
        }
        if (arr.length === 0) setActiveDate(undefined);
      }
      setLoading(false);
    })();
  }, [slug, selectedProvince]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (dayTabs.length === 0) return;

    const desiredFromNav =
      nav?.schedule?.dateVn ??
      (nav?.schedule?.releaseDateTime
        ? dayjs(nav.schedule.releaseDateTime).format('YYYY-MM-DD')
        : undefined);

    const has = (d?: string) => !!d && dayTabs.some(ti => ti.key === d);
    const candidate =
      (has(activeDate) ? activeDate : undefined) ??
      (has(desiredFromNav) ? desiredFromNav : undefined) ??
      dayTabs[0].key;

    if (candidate !== activeDate) setActiveDate(candidate);
  }, [dayTabs, nav, activeDate]);

  // Khi user đổi ngày/tỉnh -> clear chọn cũ
  useEffect(() => {
    if (!activeDate) return;
  }, [activeDate, selectedProvince, cinemasToday.length]);

  // Auto-pick from nav
  const didAutoPick = useRef(false);
  useEffect(() => {
    if (didAutoPick.current) return;
    if (!nav) return;
    if (!activeDate || cinemasToday.length === 0) return;

    const desired =
      nav.schedule.dateVn ??
      (nav.schedule.releaseDateTime
        ? dayjs(nav.schedule.releaseDateTime).format('YYYY-MM-DD')
        : undefined);

    if (desired && desired !== activeDate) return;

    const c = cinemasToday.find(x => x.id === nav.cinema.id);
    const s = c?.schedules?.find(st => st.id === nav.schedule.id);
    if (!c || !s) return;

    didAutoPick.current = true;

    void handlePick(
      { id: s.id, date: desired, time: dayjs(s.releaseDateTime).format('HH:mm') },
      {
        id: c.id,
        name: c.name,
        address_detail: c.address_detail,
        ward: c.ward,
        province: c.province,
      }
    );
  }, [nav, activeDate, cinemasToday]); // eslint-disable-line react-hooks/exhaustive-deps

  // ===== Handlers =====

  const handlePick = useCallback(
    async (s: ShowtimeBooking, c: CinemaBooking) => {
      purgeAndRevokeExceptMovie();
      const movie = useBookingStore.getState().movie;

      const movieType = movie?.movieType;
      if (!movieType) {
        console.warn('Thiếu movieType. Không thể tải vé.');
        return;
      }

      setActiveCinemaId(Number(c.id));
      setActiveShowtimeId(Number(s.id));

      setShowtime({
        id: s.id,
        date: activeDate,
        day: formatDay(activeDate ? dayjs(activeDate).format('dddd') : ''),
        time: s.time,
      });
      setCinema(c);

      await Promise.all([
        qc.prefetchQuery({
          queryKey: ['booking-ticket', c.id],
          queryFn: () =>
            ticketService.getTicket({
              limit: 999,
              page: 1,
              cinemaId: c.id,
              movieType: movie.movieType,
            }),
        }),
        qc.prefetchQuery({
          queryKey: ['booking-snack', c.id],
          queryFn: () => snackService.getSnacksByCinemaId({ cinemaId: c.id, limit: 999, page: 1 }),
        }),
      ]);

      if (s.id) {
        const res = await theaterService.getDetailTheaterByScheduleId(s.id);
        if (res.success && res.data) {
          useTheaterState.getState().initTheater(res.data);
          useBookingStore.getState().setTheater(res.data.theater.name);
        }
      }
    },
    [activeDate, qc, setCinema, setShowtime]
  );

  const onClickTab = (key: string) => {
    if (key === activeDate) return;
    setActiveDate(key);
    setActiveCinemaId(null);
    setActiveShowtimeId(null);
    clearShowtime();
  };

  const onChangeProvince = (val: string) => {
    if (val === selectedProvince) return;
    setSelectedProvince(val);
    setActiveCinemaId(null);
    setActiveShowtimeId(null);
    clearShowtime();
  };

  // ===== Render =====

  return (
    <div className="w-full mx-auto max-w-4xl text-white bg-transparent">
      {/* Title + date tabs */}
      <div className="flex flex-col items-center gap-10 mb-6">
        <h1 className="text-lg md:text-3xl lg:text-4xl font-title tracking-wider uppercase">
          {t('schedule.title', { defaultValue: 'Lịch Chiếu' })}
        </h1>
        <div className="relative flex flex-wrap justify-center gap-4">
          {dayTabs.map((tTab, idx) => {
            const isActive = activeIndex === idx;
            return (
              <button
                key={tTab.key}
                onClick={() => onClickTab(tTab.key)}
                className={[
                  'relative w-[80px] h-[50px] md:w-[120px] md:h-[72px] lg:w-[120px] lg:h-[72px]',
                  'rounded-lg border transition',
                  'flex flex-col items-center justify-center cursor-pointer',
                  isActive
                    ? 'text-[#2d2a75]'
                    : 'text-yellow-300 border-yellow-400/60 hover:bg-white/10',
                ].join(' ')}
                style={{ borderColor: isActive ? 'transparent' : undefined }}
              >
                {isActive && (
                  <motion.span
                    layoutId="day-pill"
                    initial={false}
                    className="absolute inset-0 rounded-lg bg-yellow-400"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="relative z-10 text-sm md:text-2xl font-extrabold leading-none">
                  {tTab.top}
                </span>
                <span className="relative z-10 text-xs md:text-sm font-semibold opacity-90 mt-1">
                  {tTab.isToday ? t('common.today', { defaultValue: 'Hôm nay' }) : tTab.sub}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {cinemasToday.length === 0 ? (
        <div className="w-full flex justify-center items-center my-10 gap-3 font-title text-[#f3ea28] text-lg md:text-2xl lg:text-4xl">
          <i className="pi pi-desktop text-lg md:text-2xl lg:text-5xl" />
          <span>
            {t('schedule.emptyDay', { defaultValue: 'Không có lịch chiếu cho ngày này.' })}
          </span>
        </div>
      ) : (
        <div className="w-full">
          {/* Header row */}
          <div className="w-full flex items-center justify-between my-10">
            <h2 className=" text-lg md:text-2xl lg:text-4xl font-title uppercase tracking-wide">
              {t('schedule.theaterListTitle', { defaultValue: 'Danh Sách Rạp' })}
            </h2>
            <div className="w-[1/2">
              <DropdownSelector
                label={
                  selectedProvince ||
                  t('schedule.province.placeholder', { defaultValue: 'Chọn tỉnh/thành' })
                }
                value={selectedProvince}
                options={provinceOptions}
                open={openProvince}
                onToggle={next => setOpenProvince(next)}
                onChange={onChangeProvince}
              />
            </div>
          </div>

          {/* Content */}
          {loading ? (
            <>
              <CinemaCardSkeleton />
              <CinemaCardSkeleton />
              <CinemaCardSkeleton />
            </>
          ) : (
            <div className="md:min-h-100">
              <div className="flex flex-col gap-5">
                {cinemasToday.map(cinema => (
                  <CinemaCard
                    key={cinema.id}
                    cinema={cinema}
                    isOpen={expanded[cinema.id] ?? true}
                    onToggle={id => toggleCinema(id)}
                    onPickShowtime={handlePick}
                    activeCinemaId={activeCinemaId}
                    activeShowtimeId={activeShowtimeId}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
