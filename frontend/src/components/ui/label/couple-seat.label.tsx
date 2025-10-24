import { useCallback, useMemo } from 'react';
import { useToast } from '../../../hooks/use-toast';
import { useBookingStore } from '../../../stores/booking/booking.store';
import { useTheaterState, type Seat } from '../../../stores/management/theater/theater.store';
import { useTranslation } from 'react-i18next';

interface ExtendedSeat extends Seat {
  isActive?: boolean;
}

interface SeatProps {
  seat: ExtendedSeat;
  isAdmin?: boolean;
  isUpdate?: boolean;
}

const CoupleSeatLabel = ({ seat, isAdmin = false, isUpdate = false }: SeatProps) => {
  const { t } = useTranslation('booking');

  const addSeat = useBookingStore(s => s.addSeat);
  const bookingRemoveSeat = useBookingStore(s => s.removeSeatBooking);

  const theaterUpdateCenterSeat = useTheaterState(s => s.updateCenterSeat);
  const theaterRemoveSeat = useTheaterState(s => s.removeSeat);
  const theaterUpdateMaintainSeat = useTheaterState(s => s.updateMaintainSeat);

  const toast = useToast();

  const onToggleBookSeat = useCallback(() => {
    if (seat.isBooked) return;

    if (!seat.isActive) {
      const res = addSeat({
        id: seat.id as number,
        name: seat.name,
        seatType: seat.seatType,
      });
      if (!res.ok) {
        const msg =
          {
            DUPLICATE: t('errors.seat.duplicate', {
              defaultValue: 'Ghế này đã được chọn.',
            }),
            NO_TICKET: t('errors.seat.noTicketType', {
              type: String(seat.seatType),
              defaultValue: `Bạn chưa chọn vé cho loại ghế ${seat.seatType}.`,
            }),
            LIMIT_REACHED: t('errors.seat.limit', {
              defaultValue: 'Bạn đã chọn đủ số ghế cho loại vé này.',
            }),
          }[res.reason] ?? t('errors.seat.cannotSelect', { defaultValue: 'Không thể chọn ghế.' });

        toast.current?.show({
          severity: 'error',
          summary: t('errors.seat.summary', { defaultValue: 'Lỗi' }),
          detail: msg,
          life: 3000,
        });
      }
    } else {
      bookingRemoveSeat(seat.id as number);
    }
  }, [addSeat, bookingRemoveSeat, seat, t, toast]);

  const handleClick = useCallback(() => {
    theaterUpdateCenterSeat(seat.position);
  }, [theaterUpdateCenterSeat, seat.position]);

  const handleDoubleClick = useCallback(() => {
    if (isUpdate) theaterUpdateMaintainSeat(seat.position);
  }, [isUpdate, theaterUpdateMaintainSeat, seat.position]);

  const handleRemove = useCallback(() => {
    theaterRemoveSeat(seat.position);
  }, [theaterRemoveSeat, seat.position]);

  const { bg, text, border } = useMemo(() => {
    let bg = 'bg-white';
    let text = 'text-[#663399]';
    let border = 'border border-transparent';

    if (seat.isBooked) {
      bg = 'bg-gray-500';
      text = 'text-gray-300';
      border = 'border border-gray-500';
    } else if (seat.isActive) {
      bg = 'bg-yellow-300';
    } else if (seat.isMaintain) {
      bg = 'bg-red-100';
      text = 'text-red-600';
      border = 'border-2 border-red-500';
    } else if (isAdmin) {
      border = 'border border-gray-700';
    }
    return { bg, text, border };
  }, [seat.isBooked, seat.isMaintain, isAdmin]);

  return (
    <div className="relative w-full h-5 md:h-full max-w-36 max-h-8">
      <div
        role="button"
        aria-pressed={seat.isActive}
        className={`relative w-full h-full rounded overflow-hidden flex items-center justify-center cursor-pointer ${bg} ${text} ${border}`}
        onClick={isAdmin ? handleClick : onToggleBookSeat}
        onDoubleClick={handleDoubleClick}
      >
        <span className="font-title text-[8px] md:text-sm">{seat.name}</span>
      </div>

      {isAdmin && (
        <button
          type="button"
          className="absolute -top-2 -right-2"
          onClick={handleRemove}
          aria-label={t('seat.aria.removeSeat', { defaultValue: 'Remove seat' })}
        >
          <i className="pi pi-times bg-red-500 p-1 rounded-full text-white cursor-pointer" />
        </button>
      )}
    </div>
  );
};

export default CoupleSeatLabel;
