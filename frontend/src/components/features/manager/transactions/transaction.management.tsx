import { useEffect, useMemo, useState } from 'react';
import TransactionFilter from './transaction.filter';
import TransactionPagination from './transaction.pagination';

import type { GetTransactionRequest } from '../../../../services/transaction/dto/get-transaction.request';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../common/constants/filter.constants';
import { useTransactionQuery } from '../../../../hooks/use-transaction.query';
import TransactionTable from './transaction.table';

const TransactionManagement = () => {
  const [first, setFirst] = useState(0);

  const [filter, setFilter] = useState<GetTransactionRequest>({
    page: DEFAULT_PAGE,
    limit: DEFAULT_LIMIT,
    start_date: undefined,
    end_date: undefined,
    status: undefined,
    search: '',
  });

  const [debouncedFilter, setDebouncedFilter] = useState<GetTransactionRequest>(filter);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedFilter(filter), 500);
    return () => clearTimeout(handler);
  }, [filter]);

  console.log(debouncedFilter);
  const { data: transactions, isLoading } = useTransactionQuery(debouncedFilter);

  const onPageChange = (event: { first: number; rows: number }) => {
    setFirst(event.first);
    const newPage = Math.floor(event.first / event.rows) + 1;

    if (newPage !== filter.page || event.rows !== filter.limit) {
      setFilter(prev => ({
        ...prev,
        page: newPage,
        limit: event.rows,
      }));
    }
  };

  // Tính text “Showing x - y of total” theo dữ liệu thực tế
  const showingText = useMemo(() => {
    const total = transactions?.total ?? 0;
    const rows = filter.limit || DEFAULT_LIMIT;
    const start = total === 0 ? 0 : first + 1;
    const end = Math.min(first + rows, total);
    return `Showing ${start} - ${end} of ${total}`;
  }, [transactions?.total, filter.limit, first]);

  return (
    <div className="flex flex-col gap-4 p-4 bg-white rounded-lg shadow-md">
      <TransactionFilter filter={filter} setFilter={setFilter} />

      <div className="flex items-center justify-between gap-4">
        <span className="text-sm text-gray-500">{showingText}</span>
      </div>

      <div className="overflow-x-auto">
        <TransactionTable
          loading={isLoading}
          rows={filter.limit || DEFAULT_LIMIT}
          transactions={transactions?.transactions || []}
        />
      </div>

      <div className="flex justify-center mt-4">
        <TransactionPagination
          first={first}
          rows={filter.limit || DEFAULT_LIMIT}
          totalRecords={transactions?.total || 0}
          onPageChange={onPageChange}
        />
      </div>
    </div>
  );
};

export default TransactionManagement;
