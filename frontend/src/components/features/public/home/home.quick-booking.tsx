import { useEffect, useState } from 'react';
import { DropdownSelector, type Option } from '../../../ui/dropdown/dropdown.menu';
import { cinemaService } from '../../../../services/cinema/cinema.service';
import { movieService } from '../../../../services/movie/movie.service';
import { MovieStatus } from '../../../../common/constants/movie.constant';
import { scheduleService } from '../../../../services/schedule/schedule.service';
import dayjs from 'dayjs';
import { formatDayVi } from '../../../../common/helpers/convert-date';
import { useNavigate } from 'react-router-dom';
import type { NavigateState } from '../../booking/[slug]/show-time.booking';
import type { CinemaResponse } from '../../../../services/cinema/dto/get-cinema.response';
import type { ScheduleQuickBookResponse } from '../../../../services/schedule/dto/get-schedule.response';
import { useTranslation } from 'react-i18next';

const QuickBookingBar = () => {
  const { t } = useTranslation('home');

  const [openMenu, setOpenMenu] = useState<'cinema' | 'movie' | 'date' | 'time' | null>(null);
  const [cinema, setCinema] = useState<number | null>(null);
  const [movie, setMovie] = useState<string | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<Date | null>(null);

  const [cinemaOptions, setCinemaOptions] = useState<Option<number>[]>([]);
  const [movieOptions, setMovieOptions] = useState<Option<string>[]>([]);
  const [dateOptions, setDateOptions] = useState<Option<string>[]>([]);
  const [timeOptions, setTimeOptions] = useState<Option<Date>[]>([]);

  const [listCinemas, setListCinemas] = useState<CinemaResponse[]>([]);
  const [listSchedue, setListSchedue] = useState<ScheduleQuickBookResponse[]>([]);

  const navigate = useNavigate();

  // fetch cinema
  useEffect(() => {
    let mounted = true;
    (async () => {
      const res = await cinemaService.getCinemas({
        limit: 999,
        page: 1,
        is_active: true,
        has_showtime: true,
      });
      if (res.success && res.data?.cinemas) {
        setListCinemas(res.data.cinemas);
        const opts: Option<number>[] = [
          ...res.data.cinemas.map(c => ({ label: c.name, value: c.id })),
        ];
        if (mounted) setCinemaOptions(opts);
      } else {
        console.log(res.message);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // fetch movie
  useEffect(() => {
    let mounted = true;
    if (!cinema) {
      setMovie(null);
      return;
    }
    (async () => {
      const res = await movieService.getMovies({
        limit: 999,
        page: 1,
        status: MovieStatus.SHOWING,
        has_showtime_cinema_id: cinema,
      });
      if (res.success && res.data?.movies) {
        const opts: Option<string>[] = [
          ...res.data.movies.map(c => ({ label: c.title_vi, value: c.slug_vi })),
        ];
        if (mounted) setMovieOptions(opts);
      } else {
        console.log(res.message);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [cinema]);

  // fetch dates
  useEffect(() => {
    if (!movie || !cinema) {
      setDate(null);
      return;
    }
    let mounted = true;
    (async () => {
      const res = await scheduleService.getDayFutureActive({
        cinema_id: cinema,
        movie_slug: movie,
      });
      if (res.success && res.data?.dates) {
        const opts: Option<string>[] = [
          ...res.data.dates.map(c => ({ label: formatDayVi(c), value: c })),
        ];
        if (mounted) setDateOptions(opts);
      } else {
        console.log(res.message);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [movie]);

  // fetch times
  useEffect(() => {
    if (!date || !movie || !cinema) {
      setTime(null);
      return;
    }
    let mounted = true;
    (async () => {
      const res = await scheduleService.getScheduleQuickBooking({
        cinema_id: cinema,
        movie_slug: movie,
        date: date,
      });
      if (res.success && res.data?.schedules) {
        setListSchedue(res.data.schedules);
        const opts: Option<Date>[] = [
          ...res.data.schedules.map(c => ({
            label: dayjs(c.release_date_time).format('HH:mm'),
            value: c.release_date_time,
          })),
        ];
        if (mounted) setTimeOptions(opts);
      } else {
        console.log(res.message);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [date]);

  const handleSelect = (
    menu: 'cinema' | 'movie' | 'date' | 'time',
    value: number | string | Date
  ) => {
    switch (menu) {
      case 'cinema': {
        setCinema(value as number);
        setMovie(null);
        setDate(null);
        setTime(null);
        setOpenMenu(null);
        requestAnimationFrame(() => setOpenMenu('movie'));
        break;
      }
      case 'movie': {
        setMovie(value as string);
        setOpenMenu(null);
        requestAnimationFrame(() => setOpenMenu('date'));
        break;
      }
      case 'date': {
        setDate(value as string);
        setOpenMenu(null);
        requestAnimationFrame(() => setOpenMenu('time'));
        break;
      }
      case 'time': {
        setTime(value as Date);
        setOpenMenu(null);
        break;
      }
    }
  };

  const onClickQuickBooking = () => {
    // check validate
    if (!cinema || !movie || !date || !time) return;
    const cinemaNavigate = listCinemas.find(c => c.id === cinema);
    if (!cinemaNavigate) return;
    const scheduleNavigate = listSchedue.find(s => s.release_date_time === time);
    if (!scheduleNavigate) return;

    // navigate
    const stateNavigate: NavigateState = {
      cinema: {
        id: cinema,
        name: cinemaNavigate?.name,
        province: cinemaNavigate?.province,
      },
      schedule: {
        id: scheduleNavigate?.id,
        dateVn: scheduleNavigate.day_vn,
        releaseDateTime: time,
      },
    };

    console.log(stateNavigate);
    navigate(`/booking/${movie}`, {
      state: { cinema: stateNavigate.cinema, schedule: stateNavigate.schedule },
    });
  };

  return (
    <div className="w-full flex flex-col gap-4  my-5 md:my-15">
      <h2
        className="text-center font-title  m-5
          text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-fuchsia-300 to-cyan-300
          text-3xl md:text-4xl lg:text-5xl drop-shadow-[0_2px_12px_rgba(255,255,255,.08)] uppercase tracking-tight leading-[1.2] pt-1 overflow-visible "
      >
        {t('quickBooking.title')}
      </h2>
      <div className="w-full px-10 md:px-5 flex flex-col md:flex-row items-center gap-2 justify-between bg-gradient-to-r from-indigo-100 to-purple-100 p-4 my-2 rounded  shadow-md">
        <DropdownSelector<number>
          label={t('quickBooking.placeholders.theater')}
          value={cinema ?? undefined}
          options={cinemaOptions}
          open={openMenu === 'cinema'}
          onToggle={next => setOpenMenu(next ? 'cinema' : null)}
          onChange={(value: number) => handleSelect('cinema', value)}
        />

        <DropdownSelector<string>
          label={t('quickBooking.placeholders.movie')}
          hidden={!cinema}
          value={movie ?? undefined}
          options={movieOptions}
          open={openMenu === 'movie'}
          onToggle={() => setOpenMenu(openMenu === 'movie' ? null : 'movie')}
          onChange={(value: string) => handleSelect('movie', value)}
        />
        <DropdownSelector<string>
          label={t('quickBooking.placeholders.date')}
          hidden={!movie}
          value={date ?? undefined}
          options={dateOptions}
          open={openMenu === 'date'}
          onToggle={() => setOpenMenu(openMenu === 'date' ? null : 'date')}
          onChange={(value: string) => handleSelect('date', value)}
        />

        <DropdownSelector<Date>
          label={t('quickBooking.placeholders.showtime')}
          hidden={!date}
          value={time ?? undefined}
          options={timeOptions}
          open={openMenu === 'time'}
          onToggle={() => setOpenMenu(openMenu === 'time' ? null : 'time')}
          onChange={(value: Date) => handleSelect('time', value)}
        />

        <button
          className=" w-full md:w-1/10 text-sm cursor-pointer lg:text-lg bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-title px-2 py-2 rounded-md hover:from-purple-700 hover:to-indigo-700 transition"
          onClick={onClickQuickBooking}
        >
          {t('quickBooking.cta')}
        </button>
      </div>
    </div>
  );
};

export default QuickBookingBar;
