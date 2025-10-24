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
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../../../../hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';
import { ConfirmDialog } from 'primereact/confirmdialog';
import EmptyTable from '../../../../ui/table/empty.table';
import type { TicketResponse } from '../../../../../services/tickets/dto/get-ticket.response';
import { confirmDelete } from '../../../../ui/dialog/comfirm-dialog.helper';
import { ticketService } from '../../../../../services/tickets/ticket.service';
import { MovieType } from '../../../../../common/constants/movie.constant';

interface Props {
  loading: boolean;
  rows: number;
  tickets: TicketResponse[];
}

const TicketTable = ({ loading, rows, tickets }: Props) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const navigate = useNavigate();
  const toastRef = useToast();
  const queryClient = useQueryClient();
  // Columns definition
  const columns = [
    {
      id: 'no',
      header: 'No.',
      accessorKey: 'id',
      size: 50,
      cell: (info: CellContext<TicketResponse, number>) => (
        <span className="text-gray-600">{info.row.index + 1}</span>
      ),
    },
    {
      header: 'Name',
      accessorKey: 'name',
      size: 120,
      cell: (info: CellContext<TicketResponse, string>) => (
        <span className="font-semibold text-gray-800">{info.getValue()}</span>
      ),
    },
    {
      header: 'Type',
      accessorKey: 'movieType',
      size: 200,
      cell: (info: CellContext<TicketResponse, string>) => (
        <span className="font-semibold text-gray-800">
          {info.getValue() == MovieType.TWO_D_MOVIE ? '2D' : '3D'}
        </span>
      ),
    },
    {
      header: 'Seat Type',
      accessorKey: 'seatType',
      size: 150,
      cell: (info: CellContext<TicketResponse, string>) => (
        <span className="font-semibold text-gray-800">{info.getValue()}</span>
      ),
    },
    {
      header: 'Status',
      accessorKey: 'status',
      size: 120,
      cell: (info: CellContext<TicketResponse, string>) => {
        const value = info.getValue<string>();
        return <span className="font-semibold text-gray-800">{value ?? ''}</span>;
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      accessorKey: 'id',
      size: 100,
      cell: (info: CellContext<TicketResponse, number>) => (
        <div className="flex gap-2 justify-center">
          <button
            className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors"
            onClick={() => navigate(`/manager/ticket/update/${info.getValue()}`)}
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
    },
  ];

  // Table instance
  const table = useReactTable({
    data: tickets,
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

  const handleDelete = async (item: TicketResponse) => {
    const response = await ticketService.deleteTicket(item.id);

    if (response && response.success) {
      toastRef.current?.show({
        severity: 'success',
        summary: 'Success',
        detail: 'Ticket deleted successfully',
        life: 3000,
      });
    } else {
      toastRef.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: response.message,
        life: 3000,
      });
    }

    queryClient.invalidateQueries({ queryKey: ['ticket'] });
  };

  const openDeleteDialog = (item: TicketResponse) => {
    confirmDelete(`Ticket: ${item.name}`, () => handleDelete(item));
  };

  if (loading) return <TableSkeleton columns={columns.length} />;

  return (
    <>
      <ConfirmDialog />
      {tickets.length === 0 ? (
        <EmptyTable columns={columns.length} />
      ) : (
        <table className="w-full text-sm border-separate border-spacing-y-2">
          <thead className="bg-gray-50 [&>tr>th]:text-center">
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <th
                    key={header.id}
                    className="p-4 font-semibold text-gray-600 text-center"
                    style={{ width: header.getSize() }}
                  >
                    {header.isPlaceholder ? null : (
                      <div
                        className={
                          header.column.getCanSort()
                            ? 'cursor-pointer select-none inline-flex items-center justify-center gap-2'
                            : 'inline-flex items-center justify-center'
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
                  <td key={cell.id} className="p-4 text-center">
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

export default TicketTable;
