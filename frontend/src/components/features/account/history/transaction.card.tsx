import { Tag } from 'primereact/tag';
import type { TransactionResponse } from '../../../../services/transaction/dto/transaction.response';
import { convertTimeUTC, formatDay } from '../../../../common/helpers/convert-date';
import { formatVND } from '../../../../common/helpers/convert.price';
import { Button } from 'primereact/button';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

interface TransactionCardProps {
  tx: TransactionResponse;
}

function TransactionCard({ tx }: TransactionCardProps) {
  const navigate = useNavigate();
  const { t } = useTranslation('history');

  const onOpenDetail = (orderCode: string) => {
    navigate(`/account/history/${orderCode}`);
  };

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/10 p-4 transition hover:-translate-y-[1px] hover:border-blue-500 hover:shadow-[0_8px_40px_-12px_rgba(0,0,0,.55)]">
      <div className="relative mb-3 overflow-hidden rounded-xl bg-white/10">
        <div className="aspect-video pb-[56.25%]" />
        <img
          src={tx.movie.thumbnail}
          alt={tx.movie.movieTitle}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
      </div>

      <header className="relative z-10 mb-1 flex items-start justify-baseline gap-3">
        <div className="w-full">
          <div className="text-[11px] uppercase tracking-wide text-slate-400">
            {/* Thêm tiền tố 'history.' */}
            {t('history.movie_info.order_code_label')}
          </div>
          <div className="text-base md:text-lg font-semibold tracking-wide text-white">
            {tx.orderCode}
          </div>
        </div>
        <Tag
          // Thêm tiền tố 'history.'
          value={t('history.status_success')}
          severity="success"
          className="rounded-md px-2 py-1 text-xs font-semibold"
        />
      </header>

      <div className="relative z-10 mt-2 text-sm">
        <div className="my-2 flex items-center gap-2">
          <i className="pi pi-video text-slate-300" />
          <span className="text-slate-300">
            {/* Thêm tiền tố 'history.' */}
            {t('history.movie_info.movie_label')}
          </span>
          <span className="font-medium text-slate-100">{tx.movie.movieTitle}</span>
        </div>

        <div className="my-2 flex items-center gap-2">
          <i className="pi pi-calendar text-slate-300" />
          <span className="text-slate-300">
            {/* Thêm tiền tố 'history.' */}
            {t('history.movie_info.screening_date_label')}{' '}
            <span className="font-medium text-slate-100">
              {tx.schedule.scheduleDate ? formatDay(tx.schedule.scheduleDate) : '--'}
            </span>
          </span>
        </div>

        <div className="my-2 flex items-center gap-2">
          <i className="pi pi-clock text-slate-300" />
          <span className="text-slate-300">
            {/* Thêm tiền tố 'history.' */}
            {t('history.movie_info.screening_time_label')}{' '}
            <span className="font-medium text-slate-100">
              {tx.schedule.scheduleAt ? convertTimeUTC(tx.schedule.scheduleAt) : '--'}
            </span>
          </span>
        </div>

        {/* CINEMA INFO */}
        <div className="my-2 flex items-start gap-2">
          <i className="pi pi-map-marker text-slate-300 mt-0.5" />
          <div>
            <div className="text-slate-300">
              {/* Thêm tiền tố 'history.' */}
              {t('history.movie_info.cinema_label')}{' '}
              <span className="font-medium text-slate-100">{tx.cinema?.name}</span>
              {tx.theaterName ? <span className="text-slate-400"> • {tx.theaterName}</span> : null}
            </div>
            <div className="text-xs text-slate-400">
              {[tx.cinema?.addressDetail, tx.cinema?.ward, tx.cinema?.province]
                .filter(Boolean)
                .join(', ')}
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 mt-3 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl bg-white/10 p-3 ring-1 ring-white/15">
          <div className="flex items-center justify-between">
            {/* Thêm tiền tố 'history.' */}
            <span className="text-xs text-slate-300">
              {t('history.movie_info.ticket_count_label')}
            </span>
            <i className="pi pi-ticket text-xs text-slate-400" />
          </div>
          <div className="mt-1 text-base font-semibold text-white">{tx.totalTicket}</div>
        </div>
        <div className="rounded-xl bg-white/10 p-3 ring-1 ring-white/15">
          <div className="flex items-center justify-between">
            {/* Thêm tiền tố 'history.' */}
            <span className="text-xs text-slate-300">
              {t('history.movie_info.total_amount_label')}
            </span>
            <i className="pi pi-wallet text-xs text-slate-400" />
          </div>
          <div className="mt-1 text-base font-semibold text-white">
            {formatVND(tx.totalPrice ?? 0)}
          </div>
        </div>
      </div>

      <footer className="relative z-10 mt-4 flex items-center justify-end">
        <Button
          // Thêm tiền tố 'history.'
          label={t('history.movie_info.go_to_details_button')}
          size="small"
          onClick={() => onOpenDetail(tx.orderCode)}
          outlined
          className="rounded-lg text-slate-100"
          icon="pi pi-arrow-right"
          iconPos="right"
        />
      </footer>
    </article>
  );
}

export default TransactionCard;
