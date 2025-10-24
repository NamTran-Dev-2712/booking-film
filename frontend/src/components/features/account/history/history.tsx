import { useCallback, useEffect, useMemo, useState } from 'react';
import { isArray } from 'lodash';
import { useTranslation } from 'react-i18next';

import type {
  GetListTransactionResponse,
  TransactionResponse,
} from '../../../../services/transaction/dto/transaction.response';
import { transactionService } from '../../../../services/transaction/transaction.service';
import CustomPaginator from '../../../ui/custom.paginator';
import { useToast } from '../../../../hooks/use-toast';
import TransactionSkeleton from '../../../skeletons/transaction/transaction.skeleton';
import TransactionCard from './transaction.card';

export default function TransactionHistory() {
  const { t } = useTranslation('history');
  const toast = useToast();

  const [rows, setRows] = useState<TransactionResponse[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  // pagination
  const [page, setPage] = useState(1);
  const limit = 9;
  const first = (page - 1) * limit;

  const fetchList = useCallback(async () => {
    setLoading(true);
    const res = await transactionService.getTransactionByUser({ page, limit });

    if (res.success && res.data) {
      const d = res.data as GetListTransactionResponse;
      setRows(d.transactions ?? []);
      setTotal(d.total ?? 0);
    } else {
      toast.current?.show({
        severity: 'error',
        // Giữ nguyên 'Error' hoặc dùng t('toast.errorGeneric') nếu bạn đã dịch toast
        summary: 'Error',
        detail: res.message,
        life: 3000,
      });
    }
    setLoading(false);
  }, [page, limit]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const skeletons = useMemo(() => Array.from({ length: 3 }), []);

  return (
    <section className="w-full p-4 md:p-6 text-slate-100">
      {/* HEADER */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg md:text-2xl lg:text-4xl font-title tracking-tight text-white">
            {t('history.title')}
          </h2>
          <p className="mt-1 text-sm text-slate-300">{t('history.subtitle')}</p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-sm text-slate-200">
          <i className="pi pi-receipt" />
          <span className="">{t('history.transaction_count')}</span>
          <span className="font-semibold text-white">{total}</span>
        </div>
      </div>

      {/* LIST */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {loading && skeletons.map((_, i) => <TransactionSkeleton key={i} />)}

        {!loading && rows.length === 0 && (
          <div className="w-full col-span-full">
            <div className="rounded-2xl border border-white/10 bg-white/10 p-10 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-slate-200">
                <i className="pi pi-inbox text-lg" />
              </div>
              <h3 className="text-base font-semibold text-white">{t('history.empty_title')}</h3>
              <p className="mt-1 text-sm text-slate-300">{t('history.empty_message')}</p>
            </div>
          </div>
        )}

        {!loading && isArray(rows) && rows.map(tx => <TransactionCard tx={tx} key={tx.id} />)}
      </div>

      {/* PAGINATION */}
      <div className="sticky bottom-4 mt-6">
        <div className="rounded-2xl border border-white/10 bg-white/10 p-2 backdrop-blur">
          <CustomPaginator
            first={first}
            rows={limit}
            totalRecords={total}
            onPageChange={({ first, rows }) => {
              const nextPage = Math.floor(first / rows) + 1;
              setPage(nextPage);
            }}
          />
        </div>
      </div>
    </section>
  );
}
