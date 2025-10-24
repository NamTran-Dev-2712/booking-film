import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type CellContext,
  type SortingState,
} from '@tanstack/react-table';
import { Avatar } from 'primereact/avatar';
import { useState } from 'react';
import type { ParticipantResponse } from '../../../../../../services/participant/dto/get-participant.response';
import dayjs from 'dayjs';
import TableSkeleton from '../../../../../skeletons/table.skeleton';
import { useNavigate } from 'react-router-dom';
import { confirmDelete } from '../../../../../ui/dialog/comfirm-dialog.helper';
import { participantService } from '../../../../../../services/participant/participant.service';
import { useToast } from '../../../../../../hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';
import { ConfirmDialog } from 'primereact/confirmdialog';
import EmptyTable from '../../../../../ui/table/empty.table';

interface Props {
  loading: boolean;
  rows: number;
  directors: ParticipantResponse[];
  // openEditDialog: (item: ParticipantResponse) => void;
}

const DirectorTable = ({ loading, rows, directors }: Props) => {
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
      cell: (info: CellContext<ParticipantResponse, number>) => (
        <span className="text-gray-600">{info.row.index + 1}</span>
      ),
      size: 60,
    },
    {
      header: 'Director Name',
      accessorKey: 'name',
      cell: (info: CellContext<ParticipantResponse, string>) => (
        <span className="font-medium text-gray-800">{info.getValue()}</span>
      ),
      size: 200,
    },
    {
      header: 'Birthday',
      accessorKey: 'birthday',
      cell: (info: CellContext<ParticipantResponse, string>) => (
        <span className="text-gray-500">
          {info.getValue() ? dayjs(info.getValue()).format('DD/MM/YYYY') : 'Updating...'}
        </span>
      ),
    },
    {
      header: 'Height',
      accessorKey: 'height',
      cell: (info: CellContext<ParticipantResponse, number>) => (
        <span className="text-gray-500">{info.getValue() || 'Updating...'}</span>
      ),
    },
    {
      header: 'Country',
      accessorKey: 'country',
      cell: (info: CellContext<ParticipantResponse, string>) => (
        <span className="text-gray-500">{info.getValue() || 'Updating...'}</span>
      ),
    },
    {
      header: 'Avatar',
      accessorKey: 'avatar',
      cell: (info: CellContext<ParticipantResponse, string>) => (
        <Avatar image={info.getValue()} shape="circle" size="large" />
      ),
    },
    // {
    //   header: 'Biography',
    //   accessorKey: 'biography',
    //   cell: (info: CellContext<ParticipantResponse, string>) => (
    //     <span className="text-gray-500 line-clamp-2">{info.getValue() || 'Updating...'}</span>
    //   ),
    // },
    {
      id: 'actions',
      header: 'Actions',
      accessorKey: 'id',
      cell: (info: CellContext<ParticipantResponse, number>) => (
        <div className="flex gap-2">
          <button
            className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors"
            onClick={() => navigate('/admin/directors/update/' + info.getValue())}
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
    data: directors,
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

  const handleDelete = async (item: ParticipantResponse) => {
    await participantService.deleteParticipant(item.id);
    toastRef.current?.show({
      severity: 'success',
      summary: 'Success',
      detail: 'Director deleted successfully',
      life: 3000,
    });

    queryClient.invalidateQueries({ queryKey: ['participant'] });
  };

  const openDeleteDialog = (item: ParticipantResponse) => {
    confirmDelete(`director: ${item.name}`, () => handleDelete(item));
  };

  if (loading) {
    return <TableSkeleton columns={columns.length} />;
  }

  return (
    <>
      <ConfirmDialog />
      {directors.length === 0 ? (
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

export default DirectorTable;
