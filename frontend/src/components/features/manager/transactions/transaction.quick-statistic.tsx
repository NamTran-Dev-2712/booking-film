// components/dashboard/QuickTransactionStatistics.tsx
import { useEffect, useMemo, useState } from 'react';
import type { TransactionStatisticResponse } from '../../../../services/transaction/dto/transaction.response';
import { transactionService } from '../../../../services/transaction/transaction.service';

const QuickTransactionStatistics = () => {
  const [stat, setStat] = useState<TransactionStatisticResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchStatistic = async () => {
    try {
      setLoading(true);
      const res = await transactionService.getTransactionStatistic();
      // giả sử response dạng { success: boolean; data?: TransactionStatisticResponse }
      if (res?.success) setStat(res.data ?? null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatistic();
  }, []);

  const successRate = useMemo(() => {
    if (!stat || !stat.total_transaction) return 0;
    return Math.round((stat.total_succses / stat.total_transaction) * 100);
  }, [stat]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* total transactions */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-purple-500 to-blue-600 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Total transactions</span>
          <i className="pi pi-receipt"></i>
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">
            {loading ? '—' : (stat?.total_transaction ?? 0)}
          </span>
          <span className="text-sm text-white/80">
            +{loading ? '—' : (stat?.increase_in_month ?? 0)} this month
          </span>
        </div>
      </div>

      {/* successful */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Successful</span>
          <i className="pi pi-check-circle"></i>
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">{loading ? '—' : (stat?.total_succses ?? 0)}</span>
          <span className="text-sm text-white/80">
            {loading ? '' : `${successRate}% success rate`}
          </span>
        </div>
      </div>

      {/* pending */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-amber-500 to-orange-600 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Pending</span>
          <i className="pi pi-clock"></i>
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">{loading ? '—' : (stat?.total_pending ?? 0)}</span>
          <span className="text-sm text-white/80">Awaiting processing</span>
        </div>
      </div>

      {/* (optional) failed = total - success - pending, nếu bạn muốn hiện */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-rose-500 to-red-600 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Failed</span>
          <i className="pi pi-times-circle"></i>
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">
            {loading
              ? '—'
              : Math.max(
                  0,
                  (stat?.total_transaction ?? 0) -
                    (stat?.total_succses ?? 0) -
                    (stat?.total_pending ?? 0)
                )}
          </span>
          <span className="text-sm text-white/80">Derived value</span>
        </div>
      </div>
    </div>
  );
};

export default QuickTransactionStatistics;
