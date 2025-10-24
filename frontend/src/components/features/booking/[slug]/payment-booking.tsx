import React, { useMemo, useCallback, useState } from 'react';
import { useTheaterState } from '../../../../stores/booking/theater.store';
import { formatVND } from '../../../../common/helpers/convert.price';
import { useNavigate } from 'react-router-dom';
import { commitBookingPersist, useBookingStore } from '../../../../stores/booking/booking.store';
import { useTranslation } from 'react-i18next';

const SectionTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="text-sm font-semibold tracking-wide text-amber-300">{children}</div>
);

const Row: React.FC<{ left: React.ReactNode; right: React.ReactNode }> = ({ left, right }) => (
  <div className="flex items-center justify-between py-2">
    <div className="text-slate-200">{left}</div>
    <div className="text-slate-100 font-medium">{right}</div>
  </div>
);

export default function PaymentBooking() {
  const { t } = useTranslation('booking');

  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  // selectors
  const theater = useTheaterState().theater;

  const booking = useBookingStore();
  const showtime = booking.showtime;
  const movie = booking.movie;
  const cinema = booking.cinema;
  const ticketBooking = booking.ticketBooking;
  const seatBooking = booking.seatBooking;
  const snackBooking = booking.snackBooking;
  const totalPrice = booking.totalPrice;
  const totalTicket = booking.totalTicket;

  const headerTimeText = useMemo(() => {
    if (!showtime) return '';
    const parts = [showtime.time, showtime.day, showtime.date].filter(Boolean);
    return parts.join(' • ');
  }, [showtime]);

  const seatTypeMismatch = useMemo(() => {
    const byTypeTickets = new Map<string, number>();
    const byTypeSeats = new Map<string, number>();

    for (const tkt of ticketBooking) {
      const k = String(tkt.seatType);
      byTypeTickets.set(k, (byTypeTickets.get(k) || 0) + Math.max(0, tkt.quantity));
    }
    for (const s of seatBooking) {
      const k = String(s.seatType);
      byTypeSeats.set(k, (byTypeSeats.get(k) || 0) + 1);
    }

    const problems: { type: string; need: number; selected: number }[] = [];
    const allTypes = new Set([...byTypeTickets.keys(), ...byTypeSeats.keys()]);
    for (const k of allTypes) {
      const need = byTypeTickets.get(k) || 0;
      const selected = byTypeSeats.get(k) || 0;
      if (need !== selected) problems.push({ type: k, need, selected });
    }
    return problems;
  }, [ticketBooking, seatBooking]);

  const hasAny = ticketBooking.length > 0 || seatBooking.length > 0 || snackBooking.length > 0;

  const handleConfirm = useCallback(async () => {
    try {
      setSubmitting(true);
      commitBookingPersist();
      navigate('/checkout');
    } finally {
      setSubmitting(false);
    }
  }, [navigate]);

  return (
    <div className="w-full mx-auto max-w-5xl p-4 sm:p-6">
      <div className="rounded-2xl overflow-hidden border border-slate-700/60 bg-gradient-to-b from-slate-800/70 to-slate-900/80 shadow-xl backdrop-blur">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-indigo-600/20 via-blue-600/20 to-cyan-600/20">
          {showtime ? (
            <div className="flex flex-col gap-1">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-50">
                {movie?.title ?? '—'}{' '}
                {movie?.age_condition ? (
                  <span className="text-indigo-300">({movie.age_condition})</span>
                ) : null}
              </h2>
              <div className="text-slate-200/90">{cinema?.name ?? '—'}</div>
              {cinema?.address_detail && (
                <div className="text-sm text-slate-300/80">{`${cinema.address_detail}, ${cinema.ward},  ${cinema.province}`}</div>
              )}
              <div className="mt-2 text-sm text-indigo-200/90">
                {headerTimeText}{' '}
                {theater?.name ? (
                  <span className="ml-1">
                    •{' '}
                    {t('checkout.summary.room', {
                      room: theater.name,
                      defaultValue: 'Phòng {{room}}',
                    })}
                  </span>
                ) : null}
              </div>
            </div>
          ) : (
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-50">
              {t('checkout.overviewTitle', { defaultValue: 'Tổng quan đơn hàng' })}
            </h2>
          )}
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-8">
          {!hasAny ? (
            <div className="text-center text-slate-300 py-6">
              {t('checkout.emptyHint', {
                defaultValue:
                  'Chưa có mục nào. Hãy chọn vé, ghế và bắp nước để xem tóm tắt tại đây.',
              })}
            </div>
          ) : (
            <>
              {/* Vé */}
              <section>
                <SectionTitle>{t('checkout.summary.ticket', { defaultValue: 'Vé' })}</SectionTitle>
                {ticketBooking.length === 0 ? (
                  <div className="text-slate-400 text-sm mt-2">
                    {t('checkout.summary.noneSelected', {
                      what: t('checkout.summary.ticket', { defaultValue: 'vé' }),
                      defaultValue: 'Chưa chọn vé.',
                    })}
                  </div>
                ) : (
                  <div className="mt-2 divide-y divide-slate-700/50">
                    {ticketBooking.map(tkt => (
                      <Row
                        key={tkt.id}
                        left={
                          <div className="flex flex-col">
                            <span className="font-medium">
                              {tkt.name} — {String(tkt.seatType)}
                            </span>
                            <span className="text-xs text-slate-400">
                              {String(tkt.movieType)} •{' '}
                              {t('combo.quantityShort', {
                                qty: tkt.quantity,
                                defaultValue: 'SL: {{qty}}',
                              })}
                            </span>
                          </div>
                        }
                        right={
                          <div className="text-right">
                            <div>{formatVND(tkt.price * tkt.quantity)}</div>
                            <div className="text-xs text-slate-400">
                              {formatVND(tkt.price)}{' '}
                              {t('checkout.summary.perTicket', { defaultValue: '/ vé' })}
                            </div>
                          </div>
                        }
                      />
                    ))}
                  </div>
                )}
              </section>

              {/* Ghế */}
              <section>
                <SectionTitle>{t('checkout.summary.seat', { defaultValue: 'Ghế' })}</SectionTitle>
                {seatBooking.length === 0 ? (
                  <div className="text-slate-400 text-sm mt-2">
                    {t('checkout.summary.noneSelected', {
                      what: t('checkout.summary.seat', { defaultValue: 'ghế' }),
                      defaultValue: 'Chưa chọn ghế.',
                    })}
                  </div>
                ) : (
                  <div className="mt-2 text-slate-100">
                    {seatBooking.map(s => s.name).join(', ')}
                  </div>
                )}

                {seatTypeMismatch.length > 0 && (
                  <div className="mt-3 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
                    <div className="font-semibold mb-1">
                      {t('checkout.mismatch.title', { defaultValue: 'Chưa khớp số ghế và số vé:' })}
                    </div>
                    <ul className="list-disc pl-5 space-y-1">
                      {seatTypeMismatch.map(p => (
                        <li key={p.type}>
                          {t('checkout.mismatch.item', {
                            type: p.type,
                            selected: p.selected,
                            need: p.need,
                            defaultValue: '{{type}}: đã chọn ghế {{selected}} / cần {{need}}',
                          })}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>

              {/* Bắp nước */}
              <section>
                <SectionTitle>
                  {t('checkout.summary.food', { defaultValue: 'Bắp nước' })}
                </SectionTitle>
                {snackBooking.length === 0 ? (
                  <div className="text-slate-400 text-sm mt-2">
                    {t('checkout.summary.noneSelected', {
                      what: t('checkout.summary.food', { defaultValue: 'bắp nước' }),
                      defaultValue: 'Chưa chọn bắp nước.',
                    })}
                  </div>
                ) : (
                  <div className="mt-2 divide-y divide-slate-700/50">
                    {snackBooking.map(snk => (
                      <Row
                        key={snk.id}
                        left={
                          <div className="flex flex-col">
                            <span className="font-medium">{snk.name}</span>
                            <span className="text-xs text-slate-400">
                              {t('combo.quantityShort', {
                                qty: snk.quantity,
                                defaultValue: 'SL: {{qty}}',
                              })}
                            </span>
                          </div>
                        }
                        right={
                          <div className="text-right">
                            <div>{formatVND(snk.price * snk.quantity)}</div>
                            <div className="text-xs text-slate-400">
                              {formatVND(snk.price)}{' '}
                              {t('checkout.summary.perItem', { defaultValue: '/ phần' })}
                            </div>
                          </div>
                        }
                      />
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {/* Tổng kết */}
          <div className="border-t border-dashed border-slate-700/60 pt-4 flex items-center justify-between">
            <div className="text-slate-300 text-sm">
              {t('checkout.summary.totalTickets', {
                count: totalTicket,
                defaultValue: 'Tổng vé: {{count}}',
              })}
            </div>
            <div className="text-base md:text-2xl font-extrabold text-slate-50">
              {formatVND(totalPrice)}
            </div>
          </div>

          {/* Button thanh toán */}
          <div className="pt-2">
            <button
              type="button"
              onClick={handleConfirm}
              disabled={
                submitting ||
                totalPrice <= 0 ||
                ticketBooking.length === 0 ||
                seatTypeMismatch.length > 0
              }
              className="w-full rounded-xl py-3 font-semibold tracking-wide
                         bg-amber-400 text-slate-900 hover:bg-amber-300 disabled:opacity-50
                         transition cursor-pointer"
            >
              {submitting
                ? t('checkout.actions.processing', { defaultValue: 'Đang xử lý…' })
                : t('checkout.actions.pay', { defaultValue: 'Thanh toán' })}
            </button>
            {seatTypeMismatch.length > 0 && (
              <div className="mt-2 text-xs text-red-300">
                {t('checkout.mismatch.help', {
                  defaultValue:
                    'Vui lòng chọn đủ ghế tương ứng với số vé từng loại trước khi thanh toán.',
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
