import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { TransactionDetail } from '../../../../../services/transaction/dto/transaction.response';
import { transactionService } from '../../../../../services/transaction/transaction.service';
import { useToast } from '../../../../../hooks/use-toast';
import TicketCardSummary from './ticket.card';

const StepReview: React.FC = () => {
  const { orderCode } = useParams<{ orderCode: string }>();
  const [data, setData] = useState<TransactionDetail | null>(null);

  const { t } = useTranslation('history');

  const toast = useToast();

  const fetchDetail = useCallback(async () => {
    if (!orderCode) return;
    const res = await transactionService.getTransactionDetailByOrderCode(orderCode);

    if (res.success && res.data) {
      setData(res.data);
    } else {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: res.message,
        life: 3000,
      });
    }
  }, [orderCode]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const qrImgUrl = useMemo(() => {
    if (!orderCode) return '';
    const base = String(import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
    return `${base}/transaction/qr/${encodeURIComponent(String(orderCode))}`;
  }, [orderCode]);

  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    if (!orderCode) return;
    await navigator.clipboard.writeText(String(orderCode));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const downloadQr = async () => {
    if (!qrImgUrl) return;
    const r = await fetch(qrImgUrl, { credentials: 'omit' });
    const b = await r.blob();
    const url = URL.createObjectURL(b);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qr-${orderCode}.png`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid my-10 grid-cols-1 lg:grid-cols-2 gap-8">
      {/* LEFT — QR */}
      <section className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-6 shadow-xl shadow-black/20">
        <header className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl text-white font-semibold tracking-wide">{t('qr_page.title')}</h3>
            <p className="text-xs text-white/60 mt-1">{t('qr_page.instruction')}</p>
          </div>

          {orderCode && (
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-emerald-300 text-xs">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              {/* Giả định key mới: qr_status_created */}
              {t('qr_page.qr_status_created')}
            </span>
          )}
        </header>

        <div className="grid grid-cols-1 md:grid-cols-[280px,1fr] gap-6">
          {/* QR Card */}
          <div className="rounded-xl border border-white/10 bg-black/30 p-4 flex items-center justify-center min-h-[320px]">
            {!orderCode ? (
              <div className="text-sm text-white/70">{t('qr_page.no_order_code')}</div>
            ) : imgError ? (
              <div className="text-center text-rose-300">
                <p className="font-medium">{t('qr_page.error_title')}</p>
                <p className="text-xs opacity-80 mt-1">{t('qr_page.error_message')}</p>
              </div>
            ) : (
              <>
                {/* Skeleton khi đang tải */}
                {!imgLoaded && (
                  <div className="w-[260px] h-[260px] rounded-lg bg-white/10 animate-pulse" />
                )}
                <img
                  src={qrImgUrl}
                  alt={t('qr_page.qr_alt_text')}
                  className={`w-[260px] h-[260px] object-contain transition-opacity duration-300 ${
                    imgLoaded ? 'opacity-100' : 'opacity-0 absolute'
                  }`}
                  onLoad={() => setImgLoaded(true)}
                  onError={() => setImgError(t('qr_page.error_message'))}
                />
              </>
            )}
          </div>

          {/* Info + actions */}
          <div className="space-y-4">
            <div className="rounded-xl border border-white/10 bg-black/30 p-4">
              <div className="text-sm text-white/70">{t('order_details.order_code_label')}</div>
              <div className="mt-1 flex items-center gap-3">
                <code className="font-mono text-lg text-white/90">{orderCode ?? '—'}</code>
                {orderCode && (
                  <button
                    onClick={copyCode}
                    className="text-xs rounded-md text-white px-2 py-1 border border-white/15 hover:border-white/25 bg-white/5 hover:bg-white/10 transition"
                  >
                    {copied ? t('order_details.copied') : t('order_details.copy_button')}
                  </button>
                )}
              </div>

              <ul className="mt-4 space-y-1 text-sm text-white/70">
                <li>{t('history.common_notes.qr_instruction_1')}</li>
                <li>{t('history.common_notes.qr_instruction_2')}</li>
              </ul>
            </div>

            <div className="w-full flex flex-wrap justify-center items-center gap-3">
              <button
                onClick={downloadQr}
                disabled={!orderCode || !!imgError}
                className="rounded-xl px-4 py-2 bg-gradient-to-r from-indigo-500/80 to-blue-500/80 hover:from-indigo-500 hover:to-blue-500 border border-white/10 text-white disabled:opacity-50"
              >
                {t('order_details.show_qr_button')}
              </button>

              {qrImgUrl && (
                <a
                  href={qrImgUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl px-4 py-2 border border-white/15 hover:border-white/30 bg-white/5 hover:bg-white/10 text-white"
                >
                  {t('order_details.open_in_new_tab_button')}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* RIGHT — Summary */}
      <div className="lg:pl-2">{data && <TicketCardSummary transaction={data} />}</div>
    </div>
  );
};

export default StepReview;
