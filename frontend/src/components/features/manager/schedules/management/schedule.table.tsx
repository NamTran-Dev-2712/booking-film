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
import { ProgressBar } from 'primereact/progressbar';
import { ScheduleStatus } from '../../../../../common/constants/schedule.constant';
import { Button } from 'primereact/button';
import type { ScheduleResponse } from '../../../../../services/schedule/dto/get-schedule.response';
import dayjs from 'dayjs';
import { confirmActive, confirmDelete } from '../../../../ui/dialog/comfirm-dialog.helper';
import { scheduleService } from '../../../../../services/schedule/schedule.service';
import {
  convertDateTimeUTCToLocal,
  convertDateUTCToLocal,
  convertTimeUTC,
} from '../../../../../common/helpers/convert-date';

interface Props {
  loading: boolean;
  rows: number;
  schedules: ScheduleResponse[];
}

const ScheduleTable = ({ loading, rows, schedules }: Props) => {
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
      cell: (info: CellContext<ScheduleResponse, number>) => (
        <span className="text-gray-600">{info.row.index + 1}</span>
      ),
    },
    {
      header: 'Thumbnail',
      accessorKey: 'movie.thumbnail',
      size: 120,
      cell: (info: CellContext<ScheduleResponse, string>) => (
        <img
          src={info.getValue()}
          alt="thumbnail"
          className="w-16 h-24 object-cover rounded-md mx-auto"
        />
      ),
    },
    {
      header: 'Title',
      accessorKey: 'movie.title_vi',
      size: 200,
      cell: (info: CellContext<ScheduleResponse, string>) => (
        <span className="font-semibold text-gray-800">{info.getValue()}</span>
      ),
    },
    {
      header: 'Date & Time',
      size: 180,
      cell: (info: CellContext<ScheduleResponse, string>) => (
        <div className="flex flex-col gap-2">
          <div className="text-gray-600 flex justify-center items-center gap-2">
            <i className="pi pi-calendar"></i>
            <span>{convertDateUTCToLocal(info.row.original.release_date_time)}</span>
          </div>
          <div className="text-gray-600 flex justify-center items-center gap-2">
            <i className="pi pi-clock"></i>
            <span>{convertTimeUTC(info.row.original.release_date_time)}</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Theater',
      accessorKey: 'theater.name',
      size: 150,
      cell: (info: CellContext<ScheduleResponse, string>) => (
        <div className="text-gray-600 border border-gray-300 rounded-md py-1 px-2 flex items-center justify-center gap-2">
          <i className="pi pi-home"></i>
          <span>{info.getValue()}</span>
        </div>
      ),
    },
    {
      header: 'Occupancy',
      size: 180,
      cell: (info: CellContext<ScheduleResponse, string>) => (
        <div className="flex flex-col gap-2">
          <span className="text-gray-600">
            {info.row.original.total_booked}/{info.row.original.total_seat}
          </span>
          <ProgressBar
            value={(info.row.original.total_booked / info.row.original.total_seat) * 100}
          />
        </div>
      ),
    },
    {
      header: 'Available',
      size: 180,
      cell: (info: CellContext<ScheduleResponse, string>) => {
        const schedule = info.row.original;
        const now = dayjs();
        const scheduleDateTime = dayjs(`${schedule.release_date_time}`);

        const isFullyBooked = schedule.total_seat === schedule.total_booked;
        const isEnded = scheduleDateTime.isBefore(now);

        if (isFullyBooked) {
          return (
            <div className="flex items-center gap-2 px-2 py-1 rounded-md bg-red-100 text-red-600 w-fit mx-auto">
              <i className="pi pi-times"></i>
              <span>Fully Booked</span>
            </div>
          );
        }

        if (isEnded) {
          return (
            <div className="flex items-center gap-2 px-2 py-1 rounded-md bg-yellow-100 text-yellow-600 w-fit mx-auto">
              <i className="pi pi-exclamation-triangle"></i>
              <span>Booking Ended</span>
            </div>
          );
        }

        return (
          <div className="flex items-center gap-2 px-2 py-1 rounded-md bg-green-100 text-green-600 w-fit mx-auto">
            <i className="pi pi-check-circle"></i>
            <span>Available</span>
          </div>
        );
      },
    },
    {
      header: 'Status',
      accessorKey: 'status',
      size: 120,
      cell: (info: CellContext<ScheduleResponse, string>) => {
        if (info.getValue() === ScheduleStatus.INACTIVE) {
          return <Button label="Active" onClick={() => openActiveDialog(info.row.original)} />;
        }
        return <Button label="Actived" icon="pi pi-check" disabled severity="success" />;
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      accessorKey: 'id',
      size: 100,
      cell: (info: CellContext<ScheduleResponse, number>) => (
        <div className="flex gap-2 justify-center">
          <button
            className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors"
            onClick={() => navigate(`/manager/schedules/update/${info.getValue()}`)}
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
    data: schedules,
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

  const handleDelete = async (item: ScheduleResponse) => {
    const response = await scheduleService.deleteSchedule(item.id);

    if (response && response.success) {
      toastRef.current?.show({
        severity: 'success',
        summary: 'Success',
        detail: 'Schedule deleted successfully',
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

    queryClient.invalidateQueries({ queryKey: ['schedule'] });
  };

  const openDeleteDialog = (item: ScheduleResponse) => {
    confirmDelete(
      `schedule: ${item.movie.title_vi} - ${convertDateTimeUTCToLocal(item.release_date_time)}`,
      () => handleDelete(item)
    );
  };

  const handleActive = async (item: ScheduleResponse) => {
    const response = await scheduleService.activeSchedule(item.id);

    if (response && response.success) {
      toastRef.current?.show({
        severity: 'success',
        summary: 'Success',
        detail: 'Schedule active successfully',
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

    queryClient.invalidateQueries({ queryKey: ['schedule'] });
  };

  const openActiveDialog = (item: ScheduleResponse) => {
    confirmActive(
      `schedule: ${item.movie.title_vi} - ${convertDateTimeUTCToLocal(item.release_date_time)}`,
      () => handleActive(item)
    );
  };

  if (loading) return <TableSkeleton columns={columns.length} />;

  return (
    <>
      <ConfirmDialog />
      {schedules.length === 0 ? (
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

export default ScheduleTable;
