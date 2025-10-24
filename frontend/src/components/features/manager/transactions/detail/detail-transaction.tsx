import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import dayjs from 'dayjs';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { ProgressSpinner } from 'primereact/progressspinner';

import type { TransactionDetail } from '../../../../../services/transaction/dto/transaction.response';
import { transactionService } from '../../../../../services/transaction/transaction.service';

const currency = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });

export default function TransactionDetailPage() {
  const { orderCode } = useParams<{ orderCode: string }>();
  const [detail, setDetail] = useState<TransactionDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderCode) return;
    let mounted = true;
    (async () => {
      try {
        const res = await transactionService.getTransactionDetailByOrderCodeByCinema(orderCode);
        if (mounted && res?.success) setDetail(res.data ?? null);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [orderCode]);

  const statusSeverity = useMemo(() => {
    const s = (detail?.status ?? '').toString().toUpperCase();
    if (s === 'SUCCESS') return 'success';
    if (s === 'PENDING') return 'warning';
    if (s === 'FAILED' || s === 'CANCELLED') return 'danger';
    if (s === 'REFUNDED') return 'info';
    return undefined;
  }, [detail?.status]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-72">
        <ProgressSpinner />
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="p-6">
        <div className="mb-4 text-gray-600">Transaction not found.</div>
        <Link to="/manager/transactions">
          <Button label="Back to list" icon="pi pi-arrow-left" />
        </Link>
      </div>
    );
  }

  const movieTitle = detail.movie?.movieTitle ?? '—';
  const start = detail.schedule?.scheduleAt ?? detail.schedule?.scheduleDate;
  const cinemaName = detail.cinema?.name ?? '—';
  const theaterName = detail.theaterName ?? '—';

  // totals
  const ticketTotal = detail.tickets?.reduce((s, t) => s + (t.price || 0), 0) ?? 0;
  const snackTotal = detail.snacks?.reduce((s, x) => s + (x.totalPrice || 0), 0) ?? 0;
  const grandTotal = ticketTotal + snackTotal;

  // gộp items
  const items = [
    ...(detail.tickets ?? []).map(t => ({
      key: `ticket-${t.id}`,
      type: 'Ticket' as const,
      item: `Seat ${t.seatName}`,
      variant: t.seatType,
      qty: 1,
      unit: t.price || 0,
      subtotal: t.price || 0,
    })),
    ...(detail.snacks ?? []).map(s => ({
      key: `snack-${s.id}`,
      type: 'Snack' as const,
      item: s.snackName,
      variant: '',
      qty: s.quantity || 0,
      unit: s.quantity ? s.totalPrice / s.quantity : 0,
      subtotal: s.totalPrice || 0,
    })),
  ];

  return (
    <div className="p-0 sm:p-4 flex flex-col gap-4">
      {/* ===== Sticky Header ===== */}
      <div className="sticky top-0 z-10 rounded-2xl p-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-fuchsia-600 text-white shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-3">
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight">
                #{detail.id} — {detail.orderCode}
              </h1>
              <Tag
                value={detail.status}
                severity={statusSeverity}
                className="uppercase font-semibold"
              />
            </div>
            <div className="text-white/80 text-sm">
              Created: {dayjs(detail.createdAt).format('DD/MM/YYYY HH:mm')} • Updated:{' '}
              {dayjs(detail.updatedAt).format('DD/MM/YYYY HH:mm')}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              tooltip="Copy Order Code"
              tooltipOptions={{ position: 'bottom' }}
              icon="pi pi-copy"
              className="p-button-rounded p-button-text !text-white"
              onClick={() => navigator.clipboard.writeText(detail.orderCode)}
            />
            <Button
              tooltip="Print"
              tooltipOptions={{ position: 'bottom' }}
              icon="pi pi-print"
              className="p-button-rounded p-button-text !text-white"
              onClick={() => window.print()}
            />
            <Link to="/manager/transactions">
              <Button
                label="Back"
                icon="pi pi-arrow-left"
                className="p-button-rounded p-button-text !text-white"
              />
            </Link>
          </div>
        </div>

        {/* KPI strip */}
        <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-2">
          <Kpi title="Movie" value={movieTitle} />
          <Kpi title="Showtime" value={start ? dayjs(start).format('DD/MM/YYYY HH:mm') : '—'} />
          <Kpi title="Tickets" value={String(detail.totalTicket)} />
          <Kpi title="Total" value={currency.format(detail.totalPrice)} />
        </div>
      </div>

      {/* ===== Summary 2 cột ===== */}
      <Card className="shadow-sm rounded-2xl border border-gray-100">
        <div className="grid md:grid-cols-2 gap-4">
          <InfoGroup title="Transaction">
            <InfoRow label="Order Code" value={detail.orderCode} icon="pi pi-hashtag" />
            <InfoRow label="Status" value={detail.status} icon="pi pi-info-circle" />
            <InfoRow label="Tickets" value={String(detail.totalTicket)} icon="pi pi-ticket" />
            <InfoRow label="Total" value={currency.format(detail.totalPrice)} icon="pi pi-wallet" />
          </InfoGroup>

          <InfoGroup title="Showtime & Venue">
            <InfoRow label="Movie" value={movieTitle} icon="pi pi-video" />
            <InfoRow
              label="Showtime"
              value={start ? dayjs(start).format('DD/MM/YYYY HH:mm') : '—'}
              icon="pi pi-clock"
            />
            <InfoRow label="Cinema" value={cinemaName} icon="pi pi-building" />
            <InfoRow label="Theater" value={theaterName} icon="pi pi-map-marker" />
          </InfoGroup>
        </div>
      </Card>

      {/* ===== Order Items (gộp Tickets + Snacks) ===== */}
      <Card className="shadow-sm rounded-2xl border border-gray-100">
        <div className="flex items-center gap-2 mb-3">
          <i className="pi pi-list text-gray-600" />
          <h3 className="text-base font-semibold text-gray-800">Order Items</h3>
        </div>

        {items.length ? (
          <div className="rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 sticky top-0">
                <tr className="text-left">
                  <Th>Type</Th>
                  <Th>Item</Th>
                  <Th>Variant</Th>
                  <Th className="text-center">Qty</Th>
                  <Th className="text-right">Unit Price</Th>
                  <Th className="text-right">Subtotal</Th>
                </tr>
              </thead>
              <tbody className="[&>tr:nth-child(odd)]:bg-white [&>tr:nth-child(even)]:bg-gray-50">
                {items.map(row => (
                  <tr key={row.key} className="border-b last:border-b-0">
                    <Td>{row.type}</Td>
                    <Td>{row.item}</Td>
                    <Td>{row.variant || '—'}</Td>
                    <Td className="text-center">{row.qty}</Td>
                    <Td className="text-right">{currency.format(row.unit)}</Td>
                    <Td className="text-right">{currency.format(row.subtotal)}</Td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-gray-50">
                  <td className="p-3 font-semibold" colSpan={5}>
                    Tickets Total
                  </td>
                  <td className="p-3 font-semibold text-right">{currency.format(ticketTotal)}</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="p-3 font-semibold" colSpan={5}>
                    Snacks Total
                  </td>
                  <td className="p-3 font-semibold text-right">{currency.format(snackTotal)}</td>
                </tr>
                <tr className="bg-gray-100">
                  <td className="p-3 font-bold" colSpan={5}>
                    Grand Total
                  </td>
                  <td className="p-3 font-bold text-right">{currency.format(grandTotal)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        ) : (
          <EmptyHint text="No order items" />
        )}
      </Card>
    </div>
  );
}

/* ---------- UI helpers ---------- */

function Kpi({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/10 backdrop-blur p-3">
      <div className="text-white/80 text-xs">{title}</div>
      <div className="font-bold">{value}</div>
    </div>
  );
}

function InfoGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="text-sm font-semibold text-gray-800">{title}</div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{children}</div>
    </div>
  );
}

function InfoRow({ label, value, icon }: { label: string; value: string; icon?: string }) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-xl bg-gray-50">
      {icon && <i className={`${icon} text-gray-500 mt-0.5`} />}
      <div>
        <div className="text-gray-500 text-xs">{label}</div>
        <div className="font-medium text-gray-900">{value}</div>
      </div>
    </div>
  );
}

function Th({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <th className={`p-3 font-semibold text-gray-600 ${className}`}>{children}</th>;
}
function Td({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <td className={`p-3 text-gray-800 ${className}`}>{children}</td>;
}
function EmptyHint({ text }: { text: string }) {
  return <div className="text-sm text-gray-500">{text}</div>;
}
