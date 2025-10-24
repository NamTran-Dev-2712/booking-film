import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type CellContext,
  type SortingState,
} from '@tanstack/react-table';
import { useState } from 'react';
import TableSkeleton from '../../../../skeletons/table.skeleton';
import { useToast } from '../../../../../hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';
import { confirmDelete } from '../../../../ui/dialog/comfirm-dialog.helper';
import { ConfirmDialog } from 'primereact/confirmdialog';
import dayjs from 'dayjs';
import EmptyTable from '../../../../ui/table/empty.table';
import type { TheaterResponse } from '../../../../../services/theater/dto/get-theater.response';
import { theaterService } from '../../../../../services/theater/theater.service';
import { useNavigate } from 'react-router-dom';

interface Props {
  loading: boolean;
  rows: number;
  theaters: TheaterResponse[];
}

const TheaterTable = ({ loading, rows, theaters }: Props) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const toastRef = useToast();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  // Columns definition
  const columns = [
    {
      id: 'no',
      header: 'No.',
      accessorKey: 'id',
      cell: (info: CellContext<TheaterResponse, number>) => (
        <span className="text-gray-600">{info.row.index + 1}</span>
      ),
      size: 60,
    },
    {
      header: 'Theater Name',
      accessorKey: 'name',
      cell: (info: CellContext<TheaterResponse, string>) => (
        <span className="font-medium text-gray-800">{info.getValue()}</span>
      ),
      size: 200,
    },
    {
      header: 'Total Seats',
      accessorKey: 'total_seats',
      cell: (info: CellContext<TheaterResponse, number>) => (
        <span className="text-gray-500">{info.getValue()}</span>
      ),
    },
    {
      header: 'Total Seats Center',
      accessorKey: 'total_seat_maintain',
      cell: (info: CellContext<TheaterResponse, number>) => (
        <span className="text-gray-500">{info.getValue()}</span>
      ),
    },
    {
      header: 'Created At',
      accessorKey: 'created_at',
      cell: (info: CellContext<TheaterResponse, string>) => (
        <span className="text-gray-500">{dayjs(info.getValue()).format('DD/MM/YYYY')}</span>
      ),
    },
    {
      header: 'Updated At',
      accessorKey: 'updated_at',
      cell: (info: CellContext<TheaterResponse, string>) => (
        <span className="text-gray-500">{dayjs(info.getValue()).format('DD/MM/YYYY')}</span>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      accessorKey: 'id',
      cell: (info: CellContext<TheaterResponse, string>) => (
        <div className="flex gap-2">
          <button
            className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors"
            onClick={() => navigate(`/manager/theaters/update/${info.row.original.id}`)}
          >
            <i className="pi pi-pencil"></i>
          </button>
          <button
            className="p-2 text-red-600 hover:bg-red-100 rounded-full transition-colors"
            onClick={() => openDeleteDialog(info.row.original)}
          >
            <i className="pi pi-trash"></i>
          </button>
        </div>
      ),
      size: 120,
    },
  ];

  const handleDelete = async (item: TheaterResponse) => {
    await theaterService.deleteTheater(item.id);
    toastRef.current?.show({
      severity: 'success',
      summary: 'Success',
      detail: 'Category deleted successfully',
      life: 3000,
    });
    queryClient.invalidateQueries({ queryKey: ['theater'] });
  };

  const openDeleteDialog = (item: TheaterResponse) => {
    confirmDelete(`theater: ${item.name}`, () => handleDelete(item));
  };

  // Table instance
  const table = useReactTable({
    data: theaters,
    columns,
    state: {
      sorting,
      pagination: {
        pageIndex: 0,
        pageSize: rows,
      },
    },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  if (loading) {
    return <TableSkeleton columns={columns.length} />;
  }

  return (
    <>
      {theaters.length === 0 ? (
        <EmptyTable columns={columns.length} />
      ) : (
        <table className="w-full text-sm border-separate border-spacing-y-2">
          <thead className="bg-gray-50">
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <th
                    key={header.id}
                    className="p-4 text-left font-semibold text-gray-600"
                    style={{ width: header.getSize() }}
                  >
                    {header.isPlaceholder ? null : (
                      <div
                        className={
                          header.column.getCanSort()
                            ? 'cursor-pointer select-none flex items-center gap-2'
                            : ''
                        }
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {{
                          asc: <i className="pi pi-sort-amount-up-alt" />,
                          desc: <i className="pi pi-sort-amount-down" />,
                        }[header.column.getIsSorted() as string] ?? null}
                      </div>
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map(row => (
              <tr key={row.id} className="bg-white rounded-md shadow-sm hover:bg-gray-50">
                {row.getVisibleCells().map(cell => (
                  <td key={cell.id} className="p-4">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <ConfirmDialog />
    </>
  );
};

export default TheaterTable;
