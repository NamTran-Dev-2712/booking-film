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
import CinemaDetailModal from './cinema.detail.modal';
import TableSkeleton from '../../../../skeletons/table.skeleton';
import { useNavigate } from 'react-router-dom';
import { confirmDelete } from '../../../../ui/dialog/comfirm-dialog.helper';
import { participantService } from '../../../../../services/participant/participant.service';
import { useToast } from '../../../../../hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';
import { ConfirmDialog } from 'primereact/confirmdialog';
import EmptyTable from '../../../../ui/table/empty.table';
import type { CinemaResponse } from '../../../../../services/cinema/dto/get-cinema.response';
import { Avatar } from 'primereact/avatar';
import { getDefaultAvatar } from '../../../../../common/helpers/get-default-avatar';

interface Props {
  loading: boolean;
  rows: number;
  cinemas: CinemaResponse[];
}

const CinemaTable = ({ loading, rows, cinemas }: Props) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [isDetailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedCinema, setSelectedCinema] = useState<CinemaResponse | null>(null);
  const navigate = useNavigate();
  const toastRef = useToast();
  const queryClient = useQueryClient();

  // Columns definition
  const columns = [
    {
      id: 'no',
      header: 'No.',
      accessorKey: 'id',
      cell: (info: CellContext<CinemaResponse, number>) => (
        <span className="text-gray-600">{info.row.index + 1}</span>
      ),
      size: 60,
    },
    {
      header: 'Theater Name',
      accessorKey: 'name',
      cell: (info: CellContext<CinemaResponse, string>) => (
        <span className="font-medium text-gray-800">{info.getValue()}</span>
      ),
      size: 200,
    },
    {
      header: 'Image',
      accessorKey: 'image',
      cell: (info: CellContext<CinemaResponse, string>) => (
        <span className="text-gray-500">
          <img src={info.getValue()} alt="image" className="w-40 h-20 object-cover rounded-md" />
        </span>
      ),
      size: 200,
    },
    {
      header: 'Manager',
      accessorKey: 'manager',
      cell: (info: CellContext<CinemaResponse, CinemaResponse['manager']>) => {
        const manager = info.getValue();
        if (!manager) {
          return <span className="text-gray-400 italic">Updating...</span>;
        }
        return (
          <div className="flex items-center gap-2">
            <Avatar
              image={manager.avatar}
              shape="circle"
              size="large"
              label={getDefaultAvatar(manager.fullName)}
            />
            <span className="text-gray-700">{manager.fullName}</span>
          </div>
        );
      },
      size: 200,
    },

    {
      header: 'Province',
      accessorKey: 'province',
      cell: (info: CellContext<CinemaResponse, number>) => (
        <span className="text-gray-500">{info.getValue() || 'Updating...'}</span>
      ),
    },
    {
      header: 'Ward',
      accessorKey: 'ward',
      cell: (info: CellContext<CinemaResponse, number>) => (
        <span className="text-gray-500">{info.getValue() || 'Updating...'}</span>
      ),
    },
    {
      header: 'Address Detail',
      accessorKey: 'address_detail',
      cell: (info: CellContext<CinemaResponse, string>) => (
        <span className="text-gray-500">{info.getValue() || 'Updating...'}</span>
      ),
    },
    {
      header: 'Status',
      accessorKey: 'is_active',
      cell: (info: CellContext<CinemaResponse, string>) => (
        <span className="text-gray-500">{info.getValue() ? 'ACTIVE' : 'UNACTIVE'}</span>
      ),
      size: 30,
    },
    {
      id: 'actions',
      header: 'Actions',
      accessorKey: 'id',
      cell: (info: CellContext<CinemaResponse, number>) => (
        <div className="flex gap-2">
          <button
            className="p-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
            onClick={() => {
              setSelectedCinema(info.row.original);
              setDetailModalOpen(true);
            }}
          >
            <i className="pi pi-eye"></i>
          </button>
          <button
            className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors"
            onClick={() => navigate('/admin/cinemas/update/' + info.getValue())}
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
      size: 30,
    },
  ];

  // Table instance
  const table = useReactTable({
    data: cinemas,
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

  const handleDelete = async (item: CinemaResponse) => {
    await participantService.deleteParticipant(item.id);
    toastRef.current?.show({
      severity: 'success',
      summary: 'Success',
      detail: 'Director deleted successfully',
      life: 3000,
    });

    queryClient.invalidateQueries({ queryKey: ['participant'] });
  };

  const openDeleteDialog = (item: CinemaResponse) => {
    confirmDelete(`director: ${item.name}`, () => handleDelete(item));
  };

  if (loading) {
    return <TableSkeleton columns={columns.length} />;
  }

  return (
    <>
      <ConfirmDialog />
      <CinemaDetailModal
        visible={isDetailModalOpen}
        onHide={() => setDetailModalOpen(false)}
        cinema={selectedCinema}
      />
      {cinemas.length === 0 ? (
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

export default CinemaTable;
