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
import type { MovieResponse } from '../../../../../services/movie/dto/get-movie.response';
import TableSkeleton from '../../../../skeletons/table.skeleton';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';
import { movieService } from '../../../../../services/movie/movie.service';
import { useToast } from '../../../../../hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';
import { confirmDelete } from '../../../../ui/dialog/comfirm-dialog.helper';
import { ConfirmDialog } from 'primereact/confirmdialog';
import EmptyTable from '../../../../ui/table/empty.table';

interface Props {
  loading: boolean;
  rows: number;
  movies: MovieResponse[];
}

const MovieTable = ({ loading, rows, movies }: Props) => {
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
      cell: (info: CellContext<MovieResponse, number>) => (
        <span className="text-gray-600">{info.row.index + 1}</span>
      ),
      size: 50,
    },
    {
      header: 'Thumbnail',
      accessorKey: 'thumbnail',
      cell: (info: CellContext<MovieResponse, string>) => (
        <img src={info.getValue()} alt="thumbnail" className="w-16 h-24 object-cover rounded-md" />
      ),
      size: 120,
    },
    {
      header: 'Title',
      accessorKey: 'title_vi',
      cell: (info: CellContext<MovieResponse, string>) => (
        <span className="font-semibold text-gray-800">{info.getValue()}</span>
      ),
    },
    {
      header: 'Duration',
      accessorKey: 'duration',
      cell: (info: CellContext<MovieResponse, number>) => (
        <span className="text-gray-600">{info.getValue()} min</span>
      ),
    },
    {
      header: 'Country',
      accessorKey: 'country',
      cell: (info: CellContext<MovieResponse, string>) => (
        <span className="text-gray-600">{info.getValue()}</span>
      ),
    },
    {
      header: 'Rating',
      accessorKey: 'rating',
      cell: (info: CellContext<MovieResponse, number>) => (
        <div className="flex items-center gap-1">
          <i className="pi pi-star-fill text-yellow-500" />
          <span className="text-gray-800 font-medium">
            {info.getValue() ? info.getValue() : 'N/A'}
          </span>
        </div>
      ),
    },
    {
      header: 'Premiere',
      accessorKey: 'premiere_date',
      cell: (info: CellContext<MovieResponse, Date>) => (
        <span className="text-gray-600">
          {info.getValue() ? dayjs(info.getValue()).format('DD/MM/YYYY') : 'Update later'}
        </span>
      ),
    },
    // {
    //   header: 'Created At',
    //   accessorKey: 'created_at',
    //   cell: (info: CellContext<MovieResponse, string>) => (
    //     <span className="text-gray-500">{dayjs(info.getValue()).format('DD/MM/YYYY')}</span>
    //   ),
    // },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: (info: CellContext<MovieResponse, string>) => (
        <span className="text-gray-500">{info.getValue()}</span>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      accessorKey: 'id',
      cell: (info: CellContext<MovieResponse, number>) => (
        <div className="flex gap-2">
          <button
            className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors"
            onClick={() => navigate(`/admin/movies/update/${info.getValue()}`)}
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
      size: 100,
    },
  ];

  // Table instance
  const table = useReactTable({
    data: movies,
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

  const handleDelete = async (item: MovieResponse) => {
    await movieService.deleteMovie(item.id);
    toastRef.current?.show({
      severity: 'success',
      summary: 'Success',
      detail: 'Movie deleted successfully',
      life: 3000,
    });

    queryClient.invalidateQueries({ queryKey: ['movie'] });
  };

  const openDeleteDialog = (item: MovieResponse) => {
    confirmDelete(`movie: ${item.title_en}`, () => handleDelete(item));
  };

  if (loading) return <TableSkeleton columns={columns.length} />;

  return (
    <>
      <ConfirmDialog />
      {movies.length === 0 ? (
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

export default MovieTable;
