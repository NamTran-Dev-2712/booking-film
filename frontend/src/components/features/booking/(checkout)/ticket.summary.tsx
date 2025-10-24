// components/checkout/TicketSummary.tsx
import React, { useMemo } from 'react';
import { Card } from 'primereact/card';
import { useBookingStore } from '../../../../stores/booking/booking.store';
import { formatVND } from '../../../../common/helpers/convert.price';
import { MovieType } from '../../../../common/constants/movie.constant';

const Field: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="space-y-0.5">
    <div className="text-sm text-slate-300/80">{label}</div>
    <div className="font-medium text-slate-50">{value}</div>
  </div>
);

interface Props {
  isReview?: boolean;
}
export default function TicketSummary({ isReview }: Props) {
  const movie = useBookingStore(s => s.movie);
  const cinema = useBookingStore(s => s.cinema);
  const showtime = useBookingStore(s => s.showtime);

  const ticketBooking = useBookingStore(s => s.ticketBooking);
  const seatBooking = useBookingStore(s => s.seatBooking);
  const snackBooking = useBookingStore(s => s.snackBooking);
  const totalPrice = useBookingStore(s => s.totalPrice);

  const timeText = useMemo(() => {
    if (!showtime) return '';
    return [showtime.time, showtime.day, showtime.date].filter(Boolean).join(' ');
  }, [showtime]);

  const ticketCount = ticketBooking.reduce((s, t) => s + t.quantity, 0);
  const ticketType = ticketBooking.at(0)?.movieType ?? '—';
  const seatType = ticketBooking.at(0)?.seatType ?? '—';
  const seatCode = seatBooking.map(s => s.name).join(', ') || '—';
  const combo = snackBooking.map(s => `${s.quantity} ${s.name}`).join('\n') || null;

  return (
    <Card
      className="rounded-2xl overflow-hidden border border-slate-700/60 shadow-xl bg-transparent"
      header={
        <div className="flex items-start justify-between gap-4 p-5 bg-gradient-to-r from-indigo-600/20 via-blue-600/20 to-cyan-600/20">
          <div className="space-y-1">
            <div>
              <div className="text-lg font-semibold text-slate-100">{cinema?.name ?? '—'}</div>
              {cinema?.address_detail ? (
                <div className="text-sm text-slate-300/80">{cinema.address_detail}</div>
              ) : null}
            </div>
          </div>
        </div>
      }
    >
      <div className="p-5 space-y-6">
        <div className="grid sm:grid-cols-2 gap-6">
          <h3 className="col-span-2 text-xl font-extrabold text-slate-50">
            {movie?.title ?? movie?.title ?? '—'}{' '}
            {movie?.age_condition ? (
              <span className="text-indigo-300">(T{movie.age_condition})</span>
            ) : null}
          </h3>
          <div>
            <div className="text-amber-300 font-semibold tracking-wide mb-1">Thời gian</div>
            <Field label="" value={timeText || '—'} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-amber-300 font-semibold tracking-wide mb-1">Phòng chiếu</div>
              <Field label="" value={showtime?.theater ?? '—'} />
            </div>
            <div>
              <div className="text-amber-300 font-semibold tracking-wide mb-1">Số vé</div>
              <Field label="" value={ticketCount} />
            </div>
          </div>
          <div>
            <div className="text-amber-300 font-semibold tracking-wide mb-1">Loại vé</div>
            <Field label="" value={ticketType === MovieType.TWO_D_MOVIE ? '2D' : '3D'} />
          </div>

          <div>
            <div className="text-amber-300 font-semibold tracking-wide mb-1">Loại ghế</div>
            <Field label="" value={String(seatType)} />
          </div>
          <div>
            <div className="text-amber-300 font-semibold tracking-wide mb-1">Số ghế</div>
            <Field label="" value={seatCode} />
          </div>

          {combo && (
            <div className="sm:col-span-2">
              <div className="text-amber-300 font-semibold tracking-wide mb-1">Bắp nước</div>
              <Field label="" value={<pre className="whitespace-pre-wrap">{combo}</pre>} />
            </div>
          )}
        </div>

        <div className="border-t border-dashed border-slate-700/60 pt-4 flex items-center justify-between">
          {isReview ? (
            <div className="text-amber-300 font-semibold tracking-wide">TỔNG TIỀN</div>
          ) : (
            <div className="text-amber-300 font-semibold tracking-wide">SỐ TIỀN CẦN THANH TOÁN</div>
          )}
          <div className="text-2xl font-extrabold text-slate-50">{formatVND(totalPrice)}</div>
        </div>
      </div>
    </Card>
  );
}
