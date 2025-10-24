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
import type { ManufacturerResponse } from '../../../../../services/manufacturer/dto/get-manufacturer.response';
import TableSkeleton from '../../../../skeletons/table.skeleton';
import { ConfirmDialog } from 'primereact/confirmdialog';
import { confirmDelete } from '../../../../ui/dialog/comfirm-dialog.helper';
import { manufacturerService } from '../../../../../services/manufacturer/manufacturer.service';
import { useToast } from '../../../../../hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import EmptyTable from '../../../../ui/table/empty.table';

interface Props {
  loading: boolean;
  rows: number;
  manufacturers: ManufacturerResponse[];
  openEditDialog: (item: ManufacturerResponse) => void;
}

const ManufacturerTable = ({ loading, rows, manufacturers, openEditDialog }: Props) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const toastRef = useToast();
  const queryClient = useQueryClient();

  // Columns definition
  const columns = [
    {
      id: 'no',
      header: 'No.',
      accessorKey: 'id',
      cell: (info: CellContext<ManufacturerResponse, number>) => (
        <span className="text-gray-600">{info.row.index + 1}</span>
      ),
      size: 60,
    },
    {
      header: 'Manufacturer Name',
      accessorKey: 'name',
      cell: (info: CellContext<ManufacturerResponse, string>) => (
        <span className="font-medium text-gray-800">{info.getValue()}</span>
      ),
      size: 200,
    },
    {
      header: 'Created At',
      accessorKey: 'created_at',
      cell: (info: CellContext<ManufacturerResponse, string>) => (
        <span className="text-gray-500">{dayjs(info.getValue()).format('DD/MM/YYYY')}</span>
      ),
    },
    {
      header: 'Updated At',
      accessorKey: 'updated_at',
      cell: (info: CellContext<ManufacturerResponse, string>) => (
        <span className="text-gray-500">{dayjs(info.getValue()).format('DD/MM/YYYY')}</span>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      accessorKey: 'id',
      cell: (info: CellContext<ManufacturerResponse, string>) => (
        <div className="flex gap-2">
          <button
            className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors"
            onClick={() => {
              openEditDialog(info.row.original);
            }}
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

  // Table instance
  const table = useReactTable({
    data: manufacturers,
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

  const handleDelete = async (item: ManufacturerResponse) => {
    await manufacturerService.deleteManufacturer(item.id);
    toastRef.current?.show({
      severity: 'success',
      summary: 'Success',
      detail: 'Manufacturer deleted successfully',
      life: 3000,
    });

    queryClient.invalidateQueries({ queryKey: ['manufacturer'] });
  };

  const openDeleteDialog = (item: ManufacturerResponse) => {
    confirmDelete(`manufacturer: ${item.name}`, () => handleDelete(item));
  };

  return (
    <>
      {manufacturers.length === 0 ? (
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
              <tr key={row.original.id} className="bg-white rounded-md shadow-sm hover:bg-gray-50">
                {row.getVisibleCells().map(cell => (
                  <td key={`${row.original.id}-${cell.column.id}`} className="p-4">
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

export default ManufacturerTable;
