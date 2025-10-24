import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  useReactTable,
  type CellContext,
  type SortingState,
} from '@tanstack/react-table';
import { useState } from 'react';
import dayjs from 'dayjs';
import { Button } from 'primereact/button';
import { useNavigate } from 'react-router-dom';

import TableSkeleton from '../../../skeletons/table.skeleton';
import EmptyTable from '../../../ui/table/empty.table';

import type {
  TransactionResponse,
  TransactionMovieDTO,
  TransactionScheduleDTO,
} from '../../../../services/transaction/dto/transaction.response';
import type { TransactionStatus } from '../../../../common/constants/transaction.constant';

interface Props {
  loading: boolean;
  rows: number;
  transactions: TransactionResponse[];
}

const currency = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });

function statusBadge(status?: TransactionStatus | string) {
  const s = (status ?? '').toString().toUpperCase();
  const map: Record<string, string> = {
    SUCCESS: 'bg-emerald-100 text-emerald-700',
    PENDING: 'bg-amber-100 text-amber-700',
    FAILED: 'bg-rose-100 text-rose-700',
    CANCELLED: 'bg-gray-100 text-gray-600',
    REFUNDED: 'bg-blue-100 text-blue-700',
  };
  const cls = map[s] ?? 'bg-gray-100 text-gray-700';
  const label = s
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, c => c.toUpperCase());
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${cls}`}>{label || '—'}</span>
  );
}

export default function TransactionTable({ loading, rows, transactions }: Props) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const navigate = useNavigate();

  // ===== Helpers (typed) =====
  const getMovieTitle = (m: TransactionMovieDTO | undefined) => m?.movieTitle ?? '-';

  const getShowTime = (s: TransactionScheduleDTO | undefined) => {
    const start = s?.scheduleAt;
    return start ? dayjs(start).format('DD/MM/YYYY HH:mm') : '—';
  };

  const columns = [
    {
      id: 'no',
      header: 'No.',
      cell: (info: CellContext<TransactionResponse, number>) => (
        <span className="text-gray-600">{info.row.index + 1}</span>
      ),
      size: 60,
    },
    {
      header: 'Order Code',
      accessorKey: 'orderCode',
      cell: (info: CellContext<TransactionResponse, string>) => (
        <span className="font-medium text-gray-800">{info.getValue() || '—'}</span>
      ),
    },
    {
      header: 'Movie',
      accessorFn: (row: TransactionResponse) => row.movie,
      cell: (info: CellContext<TransactionResponse, TransactionMovieDTO>) => (
        <span className="text-gray-700">{getMovieTitle(info.getValue())}</span>
      ),
    },
    {
      header: 'Showtime',
      accessorFn: (row: TransactionResponse) => row.schedule,
      cell: (info: CellContext<TransactionResponse, TransactionScheduleDTO>) => (
        <span className="text-gray-700">{getShowTime(info.getValue())}</span>
      ),
    },
    {
      header: 'Total',
      accessorKey: 'totalPrice',
      cell: (info: CellContext<TransactionResponse, number>) => (
        <span className="text-gray-800 font-semibold">
          {info.getValue() != null ? currency.format(info.getValue()) : '—'}
        </span>
      ),
    },
    {
      header: 'Status',
      accessorKey: 'status',
      size: 130,
      cell: (info: CellContext<TransactionResponse, TransactionStatus>) =>
        statusBadge(info.getValue()),
    },
    {
      header: 'Created At',
      accessorKey: 'createdAt',
      cell: (info: CellContext<TransactionResponse, string>) => (
        <span className="text-gray-600">
          {info.getValue() ? dayjs(info.getValue()).format('DD/MM/YYYY HH:mm') : '—'}
        </span>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      accessorKey: 'orderCode',
      size: 120,
      cell: (info: CellContext<TransactionResponse, number>) => (
        <Button
          size="small"
          label="Details"
          icon="pi pi-arrow-right"
          className="py-1 px-2"
          onClick={() => navigate(`/manager/transactions/${info.getValue()}`)}
        />
      ),
    },
  ];

  const table = useReactTable({
    data: transactions,
    columns,
    state: {
      sorting,
      pagination: { pageIndex: 0, pageSize: rows },
    },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  if (loading) return <TableSkeleton columns={columns.length} />;

  return transactions.length === 0 ? (
    <EmptyTable columns={columns.length} />
  ) : (
    <table className="w-full text-sm border-separate border-spacing-y-2">
      <thead className="bg-gray-50">
        {table.getHeaderGroups().map(hg => (
          <tr key={hg.id}>
            {hg.headers.map(h => (
              <th
                key={h.id}
                className="p-4 text-left font-semibold text-gray-600"
                style={{ width: h.getSize() }}
              >
                {h.isPlaceholder ? null : (
                  <div
                    className={
                      h.column.getCanSort()
                        ? 'cursor-pointer select-none flex items-center gap-2'
                        : ''
                    }
                    onClick={h.column.getToggleSortingHandler()}
                  >
                    {flexRender(h.column.columnDef.header, h.getContext())}
                    {{
                      asc: <i className="pi pi-sort-amount-up-alt" />,
                      desc: <i className="pi pi-sort-amount-down" />,
                    }[h.column.getIsSorted() as string] ?? null}
                  </div>
                )}
              </th>
            ))}
          </tr>
        ))}
      </thead>
      <tbody>
        {table.getRowModel().rows.map(r => (
          <tr key={r.id} className="bg-white rounded-md shadow-sm hover:bg-gray-50">
            {r.getVisibleCells().map(c => (
              <td key={c.id} className="p-4">
                {flexRender(c.column.columnDef.cell, c.getContext())}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
