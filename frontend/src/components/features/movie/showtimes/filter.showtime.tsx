import { useEffect, useMemo, useState } from 'react';
import { Dropdown } from 'primereact/dropdown';
import dayjs from 'dayjs';
import 'dayjs/locale/vi';
import { capitalizeFirstLetter } from '../../../../common/helpers/convert-row-to-label';
import { scheduleService } from '../../../../services/schedule/schedule.service';
import { movieService } from '../../../../services/movie/movie.service';
import { MovieStatus } from '../../../../common/constants/movie.constant';
import { cinemaService } from '../../../../services/cinema/cinema.service';
import { useTranslation } from 'react-i18next';

interface Option<T> {
  label: string;
  value: T;
}
interface Props {
  onFilterChange: (date: Date | null, movieSlug: string | null, cinemaId: number | null) => void;
}

export default function FilterShowtimes({ onFilterChange }: Props) {
  const { t } = useTranslation('showtime');

  const [dateKey, setDateKey] = useState<string | null>(null);
  const [movie, setMovie] = useState<string | null>(null);
  const [cinema, setCinema] = useState<number | null>(null);

  const [dateOptions, setDateOptions] = useState<Option<string>[]>([]);
  const [movieOptions, setMovieOptions] = useState<Option<string>[]>([]);
  const [cinemaOptions, setCinemaOptions] = useState<Option<number>[]>([]);

  const [loadingDates, setLoadingDates] = useState(false);
  const [loadingMovies, setLoadingMovies] = useState(false);
  const [loadingCinemas, setLoadingCinemas] = useState(false);

  const today = useMemo(() => dayjs().locale('vi'), []);

  // ========== FETCH DATES ==========
  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoadingDates(true);
      const res = await scheduleService.getDayFutureActive({});
      if (res.success) {
        const list = res.data?.dates ?? [];
        const opts: Option<string>[] = list.map(d => {
          const dj = dayjs(d);
          const isToday = dj.isSame(today, 'day');
          return {
            label: isToday
              ? t('filter.today', 'Hôm nay')
              : capitalizeFirstLetter(dj.format('dddd, DD/MM')),
            value: dj.format('YYYY-MM-DD'),
          };
        });

        if (mounted) {
          setDateOptions(opts);
          const todayKey = today.format('YYYY-MM-DD');
          const hasToday = opts.some(o => o.value === todayKey);
          setDateKey(prev => prev ?? (hasToday ? todayKey : (opts[0]?.value ?? null)));
        }
      } else {
        // fallback 7 ngày nếu lỗi API
        const fallback: Option<string>[] = Array.from({ length: 7 }, (_, i) => {
          const d = today.add(i, 'day');
          return {
            label:
              i === 0
                ? t('filter.today', 'Hôm nay')
                : capitalizeFirstLetter(d.format('dddd, DD/MM')),
            value: d.format('YYYY-MM-DD'),
          };
        });
        setDateOptions([...fallback]);
        setDateKey(prev => prev ?? today.format('YYYY-MM-DD'));
      }
      setLoadingDates(false);
    })();
    return () => {
      mounted = false;
    };
  }, [today, t]);

  // ========== FETCH MOVIES ==========
  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoadingMovies(true);
      const res = await movieService.getMovies({
        limit: 999,
        page: 1,
        status: MovieStatus.SHOWING,
      });
      if (res.success && res.data?.movies) {
        const opts: Option<string>[] = res.data.movies.map(m => ({
          label: m.title_vi,
          value: m.slug_vi,
        }));
        if (mounted) setMovieOptions(opts);
      }
      setLoadingMovies(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // ========== FETCH CINEMAS ==========
  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoadingCinemas(true);
      const res = await cinemaService.getCinemas({ limit: 999, page: 1 });
      if (res.success && res.data?.cinemas) {
        const opts: Option<number>[] = res.data.cinemas.map(c => ({ label: c.name, value: c.id }));
        if (mounted) setCinemaOptions(opts);
      }
      setLoadingCinemas(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const validCinema = cinema && cinema !== 0 ? cinema : null;
    const selectedDate = dateKey ? dayjs(dateKey).toDate() : null;
    const validMovie = movie && movie !== '' ? movie : null;
    onFilterChange(selectedDate, validMovie, validCinema);
  }, [dateKey, movie, cinema, onFilterChange]);

  return (
    <div className="grid gap-4 py-3 grid-cols-2 md:grid-cols-4 w-full">
      {/* Ngày */}
      <div className="flex flex-col gap-2 justify-around border rounded-lg p-2 border-gray-300 bg-transparent text-white">
        <div className="flex justify-between items-center">
          <span className="text-lg md:text-xl lg:text-2xl text-yellow-300">
            {t('filter.step.date', '1. Ngày')}
          </span>
          <i className="pi pi-calendar text-yellow-300 text-xl md:text-2xl lg:text-3xl"></i>
        </div>
        <Dropdown
          value={dateKey}
          onChange={e => setDateKey(e.value)}
          options={dateOptions}
          placeholder={t('filter.placeholder.date', 'Chọn Ngày')}
          className="w-full custom-input"
          loading={loadingDates}
        />
      </div>

      {/* Rạp */}
      <div className="flex flex-col gap-2 justify-around border rounded-lg p-2 border-gray-300 bg-transparent text-white">
        <div className="flex justify-between items-center ">
          <span className="text-lg md:text-xl lg:text-2xl text-yellow-300">
            {t('filter.step.cinema', '3. Rạp')}
          </span>
          <i className="pi pi-map-marker text-yellow-300 text-xl md:text-2xl lg:text-3xl"></i>
        </div>
        <Dropdown
          value={cinema}
          onChange={e => setCinema(e.value)}
          options={cinemaOptions}
          placeholder={t('filter.placeholder.cinema', 'Chọn Rạp')}
          className="w-full custom-input"
          loading={loadingCinemas}
        />
      </div>

      {/* Phim */}
      <div
        className="
         flex flex-col justify-around gap-2 border-1 rounded-lg p-2 border-gray-300 bg-transparent text-white
         col-span-2 row-start-2 md:col-span-2 md:col-start-2 md:row-start-1
      "
      >
        <div className="flex justify-between items-center">
          <span className="text-lg md:text-xl lg:text-2xl text-yellow-300">
            {t('filter.step.movie', '2. Phim')}
          </span>
          <i className="pi pi-video text-yellow-300 text-xl md:text-2xl lg:text-3xl"></i>
        </div>
        <Dropdown
          value={movie}
          onChange={e => setMovie(e.value)}
          options={movieOptions}
          placeholder={t('filter.placeholder.movie', 'Chọn Phim')}
          className="w-full custom-input"
          loading={loadingMovies}
        />
      </div>
    </div>
  );
}
