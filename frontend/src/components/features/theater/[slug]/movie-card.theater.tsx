import { AnimatePresence, motion } from 'framer-motion';
import { Divider } from 'primereact/divider';
import { useMemo, useState } from 'react';
import type { MovieWithGroupedSchedulesDto } from '../../../../services/cinema/dto/get-cinema-schedule.response';
import { ShowtimeButton } from '../../../ui/button/showtime.button';
import { useNavigate } from 'react-router-dom';
import type { CinemaResponse } from '../../../../services/cinema/dto/get-cinema.response';
import type { NavigateState } from '../../booking/[slug]/show-time.booking';
import { useTranslation } from 'react-i18next';
import { formatDayVi } from '../../../../common/helpers/convert-date';

interface MovieCardTheaterProps {
  movieShowtime: MovieWithGroupedSchedulesDto;
  cinemas: CinemaResponse;
}

export default function MovieCardTheater({ movieShowtime, cinemas }: MovieCardTheaterProps) {
  const { t } = useTranslation('cinema');
  const { movie, days } = movieShowtime;
  const navigate = useNavigate();

  const [showAllDays, setShowAllDays] = useState(false);
  const visibleDays = useMemo(() => (showAllDays ? days : days.slice(0, 2)), [showAllDays, days]);

  const [openDates, setOpenDates] = useState<number[]>(
    Array.from({ length: Math.min(visibleDays.length, 2) }, (_, i) => i)
  );

  const syncOpenDates = (nextShowAll: boolean) => {
    if (nextShowAll) {
      setOpenDates(Array.from({ length: days.length }, (_, i) => i));
    } else {
      setOpenDates(Array.from({ length: Math.min(days.length, 2) }, (_, i) => i));
    }
    setShowAllDays(nextShowAll);
  };

  const toggleDate = (idx: number) => {
    setOpenDates(prev => (prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]));
  };

  const onClickShowtime = (id: number, day: string) => {
    const dayActive = days.find(d => d.dateVn === day);
    const schedule = dayActive?.showtimes.find(s => s.id === id);
    if (!schedule) return;

    const stateNavigate: NavigateState = {
      cinema: {
        id: cinemas.id,
        name: cinemas.name,
        province: cinemas.province,
      },
      schedule: {
        id: schedule.id,
        dateVn: schedule.dateVn,
        releaseDateTime: schedule.releaseDateTime,
      },
    };

    navigate(`/booking/${movie.slugVi}`, {
      state: { cinema: stateNavigate.cinema, schedule: stateNavigate.schedule },
    });
  };

  return (
    <div className="w-full">
      <div className="text-white flex gap-3">
        {/* Poster */}
        <div className="w-2/5 md:w-12/25 lg:w-1/2 flex flex-col gap-2">
          <div className="w-full aspect-[2/3] overflow-hidden rounded-md">
            <img src={movie.thumbnail} alt={movie.titleVi} className="w-full h-full object-cover" />
          </div>
          {movie.ageCondition != null ? (
            <span className="flex gap-1 text-sm">
              <i className="pi pi-users text-yellow-400" />
              {t('movieCard.ageNote', { age: movie.ageCondition })}
            </span>
          ) : (
            <span className="flex gap-1 text-sm">
              <i className="pi pi-users text-yellow-400" />
              {t('movieCard.ageNote', { age: 3 })}
            </span>
          )}
        </div>

        {/* Info */}
        <div className="w-3/5 md:w-13/25 lg:w-1/2 flex flex-col justify-start gap-2">
          <div>
            <h2 className="text-md md:text-lg lg:xl font-title uppercase mb-3">{movie.titleVi}</h2>

            {/* Meta info */}
            <div className="hidden md:flex flex-wrap items-center gap-3 text-sm text-gray-300 mb-3">
              <span className="flex items-center gap-1">
                <i className="pi pi-video text-yellow-300" />
                {movie.categories.map(c => c.nameVi).join(', ')}
              </span>
              {movie.duration != null && (
                <span className="flex items-center gap-1">
                  <i className="pi pi-clock text-yellow-300" /> {movie.duration}{' '}
                  {t('common.units.minute')}
                </span>
              )}
              {movie.country && (
                <span className="flex items-center gap-1">
                  <i className="pi pi-globe text-yellow-300" /> {movie.country}
                </span>
              )}
              {movie.subType && (
                <span className="flex items-center gap-1">
                  <i className="pi pi-language text-yellow-300" />
                  {movie.subType}
                </span>
              )}
            </div>
          </div>

          {/* Showtimes */}
          <div className="space-y-2">
            {days.length === 0 ? (
              <div className="w-full flex items-center gap-2 border border-white/40 p-3 rounded-md">
                <i className="pi pi-desktop text-white" />
                <p className="text-white">{t('movieCard.noSchedule')}</p>
              </div>
            ) : (
              <>
                {visibleDays.map((d, idx) => {
                  const globalIdx = idx;
                  const isOpen = openDates.includes(globalIdx);

                  return (
                    <div
                      key={`${d.dateVn}-${idx}`}
                      className="flex flex-col items-center justify-start border border-white/40 rounded-md"
                    >
                      <button
                        className="flex items-center justify-between w-full py-2 px-3 transition"
                        onClick={() => toggleDate(globalIdx)}
                      >
                        <span className="text-xs lg:text-sm">{formatDayVi(d.dateVn)}</span>
                        <i
                          className={`pi ${isOpen ? 'pi-chevron-up' : 'pi-chevron-down'} cursor-pointer`}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            key="content"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: 'easeInOut' }}
                            className="w-full overflow-hidden"
                          >
                            <div className="px-3 flex flex-col gap-1 pb-2">
                              <span className="w-full text-yellow-300 text-xs lg:text-sm">
                                {t('movieCard.showtime')}
                              </span>
                              {d.showtimes.length === 0 ? (
                                <span className="text-xs text-white/70">
                                  {t('movieCard.noSession')}
                                </span>
                              ) : (
                                <div className="flex flex-wrap gap-2">
                                  {d.showtimes.map(ti => (
                                    <ShowtimeButton
                                      key={ti.id}
                                      id={ti.id}
                                      releaseDateTime={ti.releaseDateTime}
                                      isFull={ti.isFull}
                                      onClick={() => onClickShowtime(ti.id, d.dateVn)}
                                    />
                                  ))}
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}

                {/* Expand/Collapse */}
                {days.length > 2 && (
                  <button
                    className="cursor-pointer text-md text-yellow-400 hover:underline mt-1"
                    onClick={() => syncOpenDates(!showAllDays)}
                  >
                    {showAllDays ? t('movieCard.collapse') : t('movieCard.seeMore')}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <Divider className="md:hidden" />
    </div>
  );
}
