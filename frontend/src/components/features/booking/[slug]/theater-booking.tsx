import React, { useEffect, useState } from 'react';
import SingleSeatLabel from '../../../ui/label/single-seat.label';
import CoupleSeatLabel from '../../../ui/label/couple-seat.label';
import { SeatType } from '../../../../common/constants/theater.constant';
import { CELL_H } from '../../../../common/constants/table-seat.constant';
import { useTheaterState } from '../../../../stores/booking/theater.store';
import { useBookingStore } from '../../../../stores/booking/booking.store';
import { useTranslation } from 'react-i18next';

const src = '/src/assets/images/img-screen.png';

const TheaterBooking = () => {
  const { t } = useTranslation('booking');

  // theater
  const theater = useTheaterState(s => s.theater);
  const seats = useTheaterState(s => s.seats);
  const seatBooking = useBookingStore(s => s.seatBooking);
  const selectedIds = new Set(seatBooking.map(s => s.id));

  const useMedia = (q: string) => {
    const [m, setM] = useState(false);
    useEffect(() => {
      const mq = window.matchMedia(q);
      const fn = () => setM(mq.matches);
      fn();
      mq.addEventListener?.('change', fn);
      return () => mq.removeEventListener?.('change', fn);
    }, [q]);
    return m;
  };

  const isMdUp = useMedia('(min-width: 768px)');

  return (
    <div className="w-full flex flex-col justify-center items-center">
      <h1 className="text-lg md:text-3xl lg:text-5xl font-title tracking-wider my-20 uppercase">
        {t('seat.title', { room: theater.name, defaultValue: 'Chọn Ghế - {{room}}' })}
      </h1>

      <div className="w-full flex flex-col">
        {/* screen */}
        <div className="w-full relative flex justify-center">
          <img src={src} alt={'Screen'} className="w-full object-contain" />
          <span className="text-xl md:text-2xl lg:text-3xl font-title absolute top-1/2 left-1/2 -translate-x-1/2">
            {t('seat.screen', { defaultValue: 'Màn hình' })}
          </span>
        </div>

        {/* List Seat */}
        <table className="w-full table-fixed border-separate" style={{ borderSpacing: '2px 2px' }}>
          <colgroup>
            {isMdUp && <col style={{ width: 32 }} />}
            {Array.from({ length: theater.cols }).map((_, i) => (
              <col key={i} style={{ width: `${100 / theater.cols}%` }} />
            ))}
          </colgroup>

          <tbody>
            {Array.from({ length: theater.rows }).map((_, rowIdx) => {
              const rowSeats = seats.filter(s => s.row === rowIdx).sort((a, b) => a.col - b.col);
              const byCol = new Map(rowSeats.map(s => [s.col, s]));
              const tds: React.ReactNode[] = [];

              for (let c = 0; c < theater.cols; c++) {
                const seat = byCol.get(c);

                if (!seat) {
                  tds.push(
                    <td key={`empty-${c}`} className="p-0 lg:p-1" style={{ height: CELL_H }}>
                      <div style={{ height: CELL_H }} />
                    </td>
                  );
                  continue;
                }

                if (seat.seatType === SeatType.SINGLE) {
                  tds.push(
                    <td key={seat.name} className="p-0 lg:p-1" style={{ height: CELL_H }}>
                      <div className="w-full h-full grid place-items-center">
                        <SingleSeatLabel seat={{ ...seat, isActive: selectedIds.has(seat.id) }} />
                      </div>
                    </td>
                  );
                } else {
                  tds.push(
                    <td
                      key={seat.name}
                      className="p-0 lg:p-1"
                      style={{ height: CELL_H }}
                      colSpan={2}
                    >
                      <div className="w-full h-full grid place-items-center">
                        <CoupleSeatLabel seat={{ ...seat, isActive: selectedIds.has(seat.id) }} />
                      </div>
                    </td>
                  );
                  c++; // skip next col
                }
              }

              return (
                <tr key={rowIdx}>
                  {isMdUp && (
                    <td className="p-0 text-right align-middle" style={{ height: CELL_H }}>
                      <div className="pr-2 font-bold">{String.fromCharCode(65 + rowIdx)}</div>
                    </td>
                  )}
                  {tds}
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Note */}
        <div className="w-full grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-4 mt-10">
          {/* Regular */}
          <div className="flex items-center justify-start md:justify-center gap-3">
            <div className="flex-none w-8 h-5 md:w-10 md:h-6 grid place-items-center">
              <SingleSeatLabel
                seat={{
                  id: 0,
                  isBooked: false,
                  name: '',
                  col: 0,
                  isCenter: false,
                  row: 0,
                  position: 0,
                  seatType: SeatType.SINGLE,
                }}
              />
            </div>
            <span className="text-sm md:text-base lg:text-lg font-semibold whitespace-nowrap">
              {t('seat.legend.normal', { defaultValue: 'Ghế thường' })}
            </span>
          </div>

          {/* Couple */}
          <div className="flex items-center justify-start md:justify-center gap-3">
            <div className="flex-none w-16 h-5 md:w-16 md:h-6 grid place-items-center">
              <CoupleSeatLabel
                seat={{
                  id: 0,
                  isBooked: false,
                  name: '',
                  col: 0,
                  isCenter: false,
                  row: 0,
                  position: 0,
                  seatType: SeatType.COUPLE,
                  isActive: false,
                }}
              />
            </div>
            <span className="text-sm md:text-base lg:text-lg font-semibold whitespace-nowrap">
              {t('seat.legend.couple', { defaultValue: 'Ghế đôi' })}
            </span>
          </div>

          {/* Selected */}
          <div className="flex items-center justify-start md:justify-center gap-3">
            <div className="flex-none w-8 h-5 md:w-10 md:h-6 grid place-items-center">
              <SingleSeatLabel
                seat={{
                  id: 0,
                  isBooked: false,
                  name: '',
                  col: 0,
                  isCenter: false,
                  row: 0,
                  position: 0,
                  seatType: SeatType.SINGLE,
                  isActive: true,
                }}
              />
            </div>
            <span className="text-sm md:text-base lg:text-lg font-semibold whitespace-nowrap">
              {t('seat.legend.selected', { defaultValue: 'Ghế chọn' })}
            </span>
          </div>

          {/* Booked */}
          <div className="flex items-center justify-start md:justify-center gap-3">
            <div className="flex-none w-8 h-5 md:w-10 md:h-6 grid place-items-center">
              <SingleSeatLabel
                seat={{
                  id: 0,
                  isBooked: true,
                  name: '',
                  col: 0,
                  isCenter: false,
                  row: 0,
                  position: 0,
                  seatType: SeatType.SINGLE,
                }}
              />
            </div>
            <span className="text-sm md:text-base lg:text-lg font-semibold whitespace-nowrap">
              {t('seat.legend.booked', { defaultValue: 'Ghế đã đặt' })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TheaterBooking;
