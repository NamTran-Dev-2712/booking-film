import { useCallback, useMemo } from 'react';
import { useToast } from '../../../hooks/use-toast';
import { useBookingStore } from '../../../stores/booking/booking.store';
import { useTheaterState } from '../../../stores/management/theater/theater.store';
import type { Seat } from '../../../stores/booking/theater.store';
import { useTranslation } from 'react-i18next';

interface SeatProps {
  seat: Seat;
  isAdmin?: boolean;
  isUpdate?: boolean;
}

const SingleSeatLabel = ({ seat, isAdmin = false, isUpdate = false }: SeatProps) => {
  const { t } = useTranslation('booking');

  const addSeat = useBookingStore(s => s.addSeat);
  const removeSeatBooking = useBookingStore(s => s.removeSeatBooking);

  const updateCenterSeat = useTheaterState(s => s.updateCenterSeat);
  const removeSeatAtPos = useTheaterState(s => s.removeSeat);
  const updateMaintainSeat = useTheaterState(s => s.updateMaintainSeat);

  const toast = useToast();

  const onToggleBookSeat = useCallback(() => {
    if (seat.isBooked) {
      return;
    }

    if (!seat.isActive) {
      const res = addSeat({ id: seat.id, name: seat.name, seatType: seat.seatType });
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
      removeSeatBooking(seat.id);
    }
  }, [
    addSeat,
    removeSeatBooking,
    seat.id,
    seat.name,
    seat.seatType,
    seat.isActive,
    seat.isBooked,
    t,
    toast,
  ]);

  const handleClick = useCallback(() => {
    updateCenterSeat(seat.position);
  }, [updateCenterSeat, seat.position]);

  const handleDoubleClick = useCallback(() => {
    if (isUpdate) updateMaintainSeat(seat.position);
  }, [isUpdate, updateMaintainSeat, seat.position]);

  const handleRemove = useCallback(() => {
    removeSeatAtPos(seat.position);
  }, [removeSeatAtPos, seat.position]);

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
  }, [seat.isBooked, seat.isActive, seat.isMaintain, isAdmin]);

  return (
    <div className="relative w-full h-5 md:h-full max-w-36 max-h-8">
      <div
        role="button"
        aria-pressed={seat.isActive}
        className={`relative w-full h-full rounded overflow-hidden flex items-center justify-center cursor-pointer ${bg} ${text} ${border}`}
        onClick={isAdmin ? handleClick : onToggleBookSeat}
        onDoubleClick={handleDoubleClick}
      >
        <span className={`font-title text-[8px] md:text-sm`}>{seat.name}</span>
      </div>

      {isAdmin && (
        <button
          className="absolute -top-2 -right-2"
          onClick={handleRemove}
          aria-label={t('seat.aria.removeSeat', { defaultValue: 'Remove seat' })}
          type="button"
        >
          <i className="pi pi-times bg-red-500 p-1 rounded-full text-white cursor-pointer" />
        </button>
      )}
    </div>
  );
};

export default SingleSeatLabel;
