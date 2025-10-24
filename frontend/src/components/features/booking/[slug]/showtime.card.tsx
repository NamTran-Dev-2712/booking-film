// CinemaCard.tsx
import { AnimatePresence, motion } from 'framer-motion';
import { ShowtimeButton } from '../../../ui/button/showtime.button';
import dayjs from 'dayjs';
import type { CinemaBooking, ShowtimeBooking } from '../../../../stores/booking/booking.store';
import type { CinemaShowtime } from '../../../../services/schedule/dto/get-schedule.response';
import { useTranslation } from 'react-i18next';

interface CinemaCardProps {
  cinema: CinemaShowtime;
  isOpen: boolean;
  onToggle: (id: number) => void;
  dateLabel?: string; // optional override label
  onPickShowtime?: (s: ShowtimeBooking, c: CinemaBooking) => void;
  activeCinemaId?: number | null;
  activeShowtimeId?: number | null;
}

export const CinemaCard: React.FC<CinemaCardProps> = ({
  cinema,
  isOpen,
  onToggle,
  onPickShowtime,
  dateLabel,
  activeCinemaId,
  activeShowtimeId,
}) => {
  const { t } = useTranslation('booking');

  const label =
    dateLabel ?? t('schedule.theaterCard.showtimeLabel', { defaultValue: 'Suất chiếu' });

  return (
    <motion.div
      layout="position"
      initial={false}
      className="rounded bg-[#663399] border border-white/10 overflow-hidden"
    >
      {/* Header */}
      <button
        onClick={() => onToggle(cinema.id)}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between p-2 md:p-5 text-left"
      >
        <div>
          <h3 className="text-md md:text-xl lg:text-2xl md:my-4 font-title text-yellow-300">
            {cinema.name}
          </h3>
          <p className="mt-2 text-xs md:text-base">
            {cinema.address_detail}
            {cinema.ward ? `, ${cinema.ward}` : ''}
            {cinema.province ? `, ${cinema.province}` : ''}
          </p>
        </div>
        <i className={`cursor-pointer pi pi-chevron-${isOpen ? 'up' : 'down'} text-white`} />
      </button>

      {/* Body */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            style={{ overflow: 'hidden', willChange: 'height, opacity' }}
          >
            <div className="px-2 md:px-5 pb-4">
              <div className="text-[11px] md:text-xs uppercase tracking-wide opacity-80 mb-2">
                {label}
              </div>

              {cinema.schedules.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {cinema.schedules.map(show => {
                    const isActive = activeCinemaId === cinema.id && activeShowtimeId === show.id;

                    return (
                      <ShowtimeButton
                        key={show.id}
                        id={show.id}
                        releaseDateTime={show.releaseDateTime}
                        isFull={show.isFull}
                        isActive={isActive}
                        onClick={() =>
                          onPickShowtime?.(
                            {
                              id: show.id,
                              date: show.day_vn,
                              time: dayjs(show.releaseDateTime).format('HH:mm'),
                            },
                            {
                              id: cinema.id,
                              name: cinema.name,
                              address_detail: cinema.address_detail,
                              province: cinema.province,
                              ward: cinema.ward,
                            }
                          )
                        }
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="w-full flex items-center gap-2 border border-white/20 p-2 md:p-3 rounded-md">
                  <i className="pi pi-desktop text-white" />
                  <p className="text-white text-xs md:text-base">
                    {t('schedule.theaterCard.noShowtime', {
                      defaultValue: 'Hiện chưa có suất chiếu.',
                    })}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
