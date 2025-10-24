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
import { useQueryClient } from '@tanstack/react-query';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { useToast } from '../../../../../hooks/use-toast';
import TableSkeleton from '../../../../skeletons/table.skeleton';
import EmptyTable from '../../../../ui/table/empty.table';
import type { SnackResponse } from '../../../../../services/snack/dto/get-snack.response';
import { formatVND } from '../../../../../common/helpers/convert.price';
import { snackService } from '../../../../../services/snack/snack.service';
import { SnackStatus } from '../../../../../common/constants/snack.constants';
import { Button } from 'primereact/button';

interface Props {
  loading: boolean;
  rows: number;
  snacks: SnackResponse[];
}

type Operation = 'status' | 'delete';

const SnackTable = ({ loading, rows, snacks }: Props) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [busyId, setBusyId] = useState<number | null>(null);
  const toastRef = useToast();
  const queryClient = useQueryClient();

  // --- Actions ---
  const handleChangeStatus = async (item: SnackResponse, next: SnackStatus) => {
    setBusyId(item.id);
    const res = await snackService.updateStatusSnack(item.id, { status: next });
    if (res?.success) {
      toastRef.current?.show({
        severity: 'success',
        summary: 'Success',
        detail:
          next === SnackStatus.ACTIVE
            ? 'Snack activated successfully'
            : 'Snack deactivated successfully',
        life: 2500,
      });
      queryClient.invalidateQueries({ queryKey: ['snack'] });
    } else {
      toastRef.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: res?.message || 'Something went wrong',
        life: 3000,
      });
    }
  };

  const handleDelete = async (item: SnackResponse) => {
    setBusyId(item.id);
    const res = await snackService.updateStatusSnack(item.id, { status: SnackStatus.DELETED });
    if (res?.success ?? true) {
      toastRef.current?.show({
        severity: 'success',
        summary: 'Success',
        detail: 'Snack deleted successfully',
        life: 2000,
      });
      queryClient.invalidateQueries({ queryKey: ['snack'] });
    } else {
      toastRef.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: res?.message || 'Something went wrong',
        life: 3000,
      });
    }
  };

  const openConfirm = (item: SnackResponse, op: Operation, next?: SnackStatus) => {
    if (op === 'status' && !next) return;
    console.log(next);
    const isActivate = next === SnackStatus.ACTIVE;

    confirmDialog({
      header:
        op === 'status' ? (isActivate ? 'Activate snack' : 'Deactivate snack') : 'Delete snack',
      message:
        op === 'status'
          ? `Are you sure you want to ${isActivate ? 'activate' : 'deactivate'} "${item.name}"?`
          : `This action cannot be undone. Delete "${item.name}"?`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel:
        op === 'status' ? (isActivate ? 'Yes, Activate' : 'Yes, Deactivate') : 'Yes, Delete',
      rejectLabel: 'Cancel',
      acceptClassName:
        op === 'status'
          ? isActivate
            ? 'p-button-success'
            : 'p-button-warning'
          : 'p-button-danger',
      accept: () =>
        op === 'status' ? handleChangeStatus(item, next as SnackStatus) : handleDelete(item),
    });
  };

  // --- Columns ---
  const columns = [
    {
      id: 'no',
      header: 'No.',
      accessorKey: 'id',
      cell: (info: CellContext<SnackResponse, number>) => (
        <span className="text-gray-600">{info.row.index + 1}</span>
      ),
      size: 10,
    },
    {
      header: 'Snack Name',
      accessorKey: 'name',
      cell: (info: CellContext<SnackResponse, string>) => (
        <span className="font-medium text-gray-800">{info.getValue()}</span>
      ),
      size: 150,
    },
    {
      header: 'Thumbnail',
      accessorKey: 'thumbnail',
      cell: (info: CellContext<SnackResponse, string>) => (
        <img src={info.getValue()} alt="thumbnail" className="w-20 h-20 object-cover rounded-md" />
      ),
      size: 50,
    },
    {
      header: 'Description',
      accessorKey: 'description',
      cell: (info: CellContext<SnackResponse, string>) => (
        <span className="text-gray-500">{info.getValue() || 'Updating...'}</span>
      ),
      size: 250,
    },
    {
      header: 'Price',
      accessorKey: 'price',
      cell: (info: CellContext<SnackResponse, number>) => (
        <span className="text-gray-500">{formatVND(info.getValue()) || 'Updating...'}</span>
      ),
      size: 50,
    },
    {
      header: 'Type',
      accessorKey: 'type',
      cell: (info: CellContext<SnackResponse, string>) => (
        <span className="text-gray-500">{info.getValue() || 'Updating...'}</span>
      ),
      size: 50,
    },
    {
      header: 'Status',
      accessorKey: 'status',
      size: 120,
      cell: (info: CellContext<SnackResponse, SnackStatus>) => {
        const item = info.row.original;
        const isBusy = busyId === item.id;
        console.log(item);

        if (info.getValue() === SnackStatus.ACTIVE) {
          return (
            <Button
              label={isBusy ? 'Activating...' : 'Activate'}
              icon="pi pi-check"
              severity="success"
              onClick={() => openConfirm(item, 'status', SnackStatus.INACTIVE)}
            />
          );
        }
        return (
          <Button
            label={isBusy ? 'Deactivating...' : 'Deactivate'}
            icon="pi pi-ban"
            severity="warning"
            outlined
            onClick={() => openConfirm(item, 'status', SnackStatus.ACTIVE)}
          />
        );
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      size: 140,
      cell: (info: CellContext<SnackResponse, unknown>) => {
        const item = info.row.original;
        return (
          <div className="flex items-center gap-2">
            <Button
              label="Delete"
              icon="pi pi-trash"
              severity="danger"
              outlined
              onClick={() => openConfirm(item, 'delete')}
            />
          </div>
        );
      },
    },
  ];

  // --- Table instance ---
  const table = useReactTable({
    data: snacks,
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
      <ConfirmDialog />
      {snacks.length === 0 ? (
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
    </>
  );
};

export default SnackTable;
