// components/checkout/TicketSummary.tsx
import React, { useMemo } from 'react';
import { Card } from 'primereact/card';
import { useTranslation } from 'react-i18next';
import type { TransactionDetail } from '../../../../../services/transaction/dto/transaction.response';
import { convertTimeUTC, formatDay } from '../../../../../common/helpers/convert-date';
import { formatVND } from '../../../../../common/helpers/convert.price';
import { MovieType } from '../../../../../common/constants/movie.constant';

const Field: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="space-y-0.5">
    {label ? <div className="text-sm text-slate-300/80">{label}</div> : null}
    <div className="font-medium text-slate-50">{value}</div>
  </div>
);

interface Props {
  transaction: TransactionDetail;
}

export default function TicketCardSummary({ transaction }: Props) {
  // Thay đổi: Dùng namespace 'history'
  const { t } = useTranslation('history');

  const movieTitle = transaction.movie?.movieTitle ?? '—';
  const cinemaName = transaction.cinema?.name ?? '—';
  const cinemaAddr = [
    transaction.cinema?.addressDetail,
    transaction.cinema?.ward,
    transaction.cinema?.province,
  ]
    .filter(Boolean)
    .join(', ');
  const theaterName = transaction.theaterName ?? '—';

  const timeText = useMemo(() => {
    const parts: string[] = [];
    if (transaction.schedule?.scheduleAt)
      parts.push(convertTimeUTC(transaction.schedule.scheduleAt));
    if (transaction.schedule?.scheduleDate)
      parts.push(formatDay(transaction.schedule.scheduleDate));
    return parts.join(' ');
  }, [transaction.schedule]);

  const ticketCount = transaction.totalTicket ?? transaction.tickets?.length ?? 0;

  const ticketTypeDisplay = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of transaction.tickets ?? []) {
      const key = String(t.movieType === MovieType.TWO_D_MOVIE ? '2D' : '3D');
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    if (map.size === 0) return '—';
    return Array.from(map.entries())
      .map(([type, qty]) => `${qty} x ${type}`)
      .join(', ');
  }, [transaction.tickets]);

  const seatTypeDisplay = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of transaction.tickets ?? []) {
      const key = String(t.seatType);
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    if (map.size === 0) return '—';
    return Array.from(map.entries())
      .map(([type, qty]) => `${qty} x ${type}`)
      .join(', ');
  }, [transaction.tickets]);

  const seatCode = useMemo(() => {
    const codes = (transaction.tickets ?? []).map(t => t.seatName).filter(Boolean);
    return codes.length ? codes.join(', ') : '—';
  }, [transaction.tickets]);

  const { ticketLines, ticketTotal } = useMemo(() => {
    const lines =
      (transaction.tickets ?? []).map(t => ({
        label: `${t.seatName || '—'} • ${String(t.movieType)}${
          t.seatType ? ` • ${String(t.seatType)}` : ''
        }`,
        price: Number(t.price || 0),
      })) ?? [];
    const total = lines.reduce((s, l) => s + l.price, 0);
    return { ticketLines: lines, ticketTotal: total };
  }, [transaction.tickets]);

  const { snackLines, snackTotal } = useMemo(() => {
    const lines =
      (transaction.snacks ?? []).map(s => {
        const qty = Number(s.quantity || 0);
        const total = Number(s.totalPrice || 0);
        const unit = qty > 0 ? total / qty : 0;
        return {
          label: `${qty} x ${s.snackName}`,
          // Gọi key trực tiếp từ namespace history (cần đảm bảo nó được đặt đúng chỗ)
          sub:
            qty > 0
              ? t('order_details.snack_unit_price_prefix', { unitPrice: formatVND(unit) })
              : '',
          total,
        };
      }) ?? [];
    const total = lines.reduce((s, l) => s + l.total, 0);
    return { snackLines: lines, snackTotal: total };
  }, [transaction.snacks]);

  const grandTotal = transaction.totalPrice ?? ticketTotal + snackTotal;

  return (
    <Card
      className="rounded-2xl overflow-hidden border border-slate-700/60 shadow-xl bg-transparent"
      header={
        <div className="flex items-start justify-between gap-4 p-5 bg-gradient-to-r from-indigo-600/20 via-blue-600/20 to-cyan-600/20">
          <div className="space-y-1">
            <div className="text-lg font-semibold text-slate-100">{cinemaName}</div>
            {cinemaAddr ? <div className="text-sm text-slate-300/80">{cinemaAddr}</div> : null}
          </div>
        </div>
      }
    >
      <div className="p-5 space-y-6">
        {/* Tổng quan */}
        <div className="grid gap-6 grid-cols-2">
          <h3 className="col-span-full text-lg sm:text-xl font-extrabold text-slate-50 leading-tight">
            {movieTitle}
          </h3>

          <div>
            {/* order_details.showtime_label */}
            <div className="mb-1 text-amber-300 font-semibold tracking-wide text-xs sm:text-sm">
              {t('order_details.showtime_label')}
            </div>
            <Field label="" value={timeText || '—'} />
          </div>

          {/* Nhóm 3 ô → 2 cột từ sm */}
          <div className="col-span-full grid grid-cols-2 gap-4">
            <div>
              {/* order_details.theater_room_label */}
              <div className="mb-1 text-amber-300 font-semibold tracking-wide text-xs sm:text-sm">
                {t('order_details.theater_room_label')}
              </div>
              <Field label="" value={theaterName} />
            </div>
            <div>
              {/* order_details.seat_count_label */}
              <div className="mb-1 text-amber-300 font-semibold tracking-wide text-xs sm:text-sm">
                {t('order_details.seat_count_label')}
              </div>
              <Field label="" value={ticketCount} />
            </div>
            <div className="sm:col-span-2">
              {/* order_details.ticket_type_label */}
              <div className="mb-1 text-amber-300 font-semibold tracking-wide text-xs sm:text-sm">
                {t('order_details.ticket_type_label')}
              </div>
              <Field label="" value={ticketTypeDisplay} />
            </div>
          </div>

          <div>
            {/* order_details.seat_type_label */}
            <div className="mb-1 text-amber-300 font-semibold tracking-wide text-xs sm:text-sm">
              {t('order_details.seat_type_label')}
            </div>
            <Field label="" value={seatTypeDisplay} />
          </div>

          <div>
            {/* order_details.seat_number_label */}
            <div className="mb-1 text-amber-300 font-semibold tracking-wide text-xs sm:text-sm">
              {t('order_details.seat_number_label')}
            </div>
            <Field label="" value={seatCode} />
          </div>
        </div>

        {/* Chi tiết vé */}
        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
          {/* order_details.ticket_details_title */}
          <div className="mb-3 text-xs sm:text-sm font-semibold text-slate-100">
            {t('order_details.ticket_details_title')}
          </div>

          {ticketLines.length === 0 ? (
            // order_details.no_tickets
            <div className="text-sm text-slate-400">{t('order_details.no_tickets')}</div>
          ) : (
            <ul className="space-y-2">
              {ticketLines.map((l, i) => (
                <li key={`t-${i}`} className="flex items-center justify-between text-sm">
                  <span className="text-slate-200">{l.label}</span>
                  <span className="font-medium text-slate-50">{formatVND(l.price)}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-3 flex items-center justify-between border-t border-dashed border-white/10 pt-3 text-sm">
            {/* order_details.total_tickets_label */}
            <span className="text-slate-300">{t('order_details.total_tickets_label')}</span>
            <span className="font-semibold text-slate-50">{formatVND(ticketTotal)}</span>
          </div>
        </div>

        {/* Chi tiết bắp/nước */}
        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
          {/* order_details.food_beverage_details_title */}
          <div className="mb-3 text-xs sm:text-sm font-semibold text-slate-100">
            {t('order_details.food_beverage_details_title')}
          </div>

          {snackLines.length === 0 ? (
            // order_details.no_food_beverage
            <div className="text-sm text-slate-400">{t('order_details.no_food_beverage')}</div>
          ) : (
            <ul className="space-y-2">
              {snackLines.map((l, i) => (
                <li key={`s-${i}`} className="flex items-start justify-between text-sm">
                  <div className="text-slate-200">
                    <div>{l.label}</div>
                    {l.sub && <div className="text-xs text-slate-400">{l.sub}</div>}
                  </div>
                  <span className="ml-4 shrink-0 font-medium text-slate-50">
                    {formatVND(l.total)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-3 flex items-center justify-between border-t border-dashed border-white/10 pt-3 text-sm">
            {/* order_details.total_food_beverage_label */}
            <span className="text-slate-300">{t('order_details.total_food_beverage_label')}</span>
            <span className="font-semibold text-slate-50">{formatVND(snackTotal)}</span>
          </div>
        </div>

        {/* Tổng tiền */}
        <div className="flex items-center justify-between border-t border-dashed border-slate-700/60 pt-4">
          {/* order_details.total_price_label */}
          <div className="text-amber-300 font-semibold tracking-wide">
            {t('order_details.total_price_label')}
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-slate-50">
            {formatVND(grandTotal)}
          </div>
        </div>
      </div>
    </Card>
  );
}
