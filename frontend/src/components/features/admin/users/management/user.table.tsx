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
import { Dropdown, type DropdownChangeEvent } from 'primereact/dropdown';
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { confirmDialog, ConfirmDialog } from 'primereact/confirmdialog';
import { useToast } from '../../../../../hooks/use-toast';
import { confirmDelete } from '../../../../ui/dialog/comfirm-dialog.helper';
import TableSkeleton from '../../../../skeletons/table.skeleton';
import EmptyTable from '../../../../ui/table/empty.table';
import type { UserResponse } from '../../../../../services/user/dto/get-user.response';
import dayjs from 'dayjs';
import { userService } from '../../../../../services/user/user.service';
import { getDefaultAvatar } from '../../../../../common/helpers/get-default-avatar';

interface Props {
  loading: boolean;
  rows: number;
  users: UserResponse[];
}

const UserTable = ({ loading, rows, users }: Props) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [savingId, setSavingId] = useState<number | null>(null);
  const toastRef = useToast();
  const queryClient = useQueryClient();

  const handleDelete = async (item: UserResponse) => {
    await userService.deleteUser(item.id);
    toastRef.current?.show({
      severity: 'success',
      summary: 'Success',
      detail: 'User deleted successfully',
      life: 3000,
    });
    queryClient.invalidateQueries({ queryKey: ['user'] });
  };

  const openDeleteDialog = (item: UserResponse) => {
    confirmDelete(`user: ${item.full_name}`, () => handleDelete(item));
  };

  // cập nhật status
  const handleStatusChange = async (user: UserResponse, nextStatus: 'ACTIVE' | 'BANNED') => {
    try {
      setSavingId(user.id);
      const formData = new FormData();
      formData.append('status', nextStatus);
      const users = await userService.updateUser(user.id, formData);
      console.log(users);
      toastRef.current?.show({
        severity: 'success',
        summary: 'Updated',
        detail: `Status changed to ${nextStatus}`,
        life: 2500,
      });
      queryClient.invalidateQueries({ queryKey: ['user'] });
    } catch {
      toastRef.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: 'Update status failed',
        life: 3000,
      });
    } finally {
      setSavingId(null);
    }
  };

  const statusOptions = [
    { label: 'active', value: 'ACTIVE' },
    { label: 'banned', value: 'BANNED' },
  ] as const;

  // Columns definition
  const columns = [
    {
      id: 'no',
      header: 'No.',
      accessorKey: 'id',
      cell: (info: CellContext<UserResponse, number>) => (
        <span className="text-gray-600">{info.row.index + 1}</span>
      ),
      size: 10,
    },
    {
      header: 'Full Name',
      accessorKey: 'full_name',
      cell: (info: CellContext<UserResponse, string>) => (
        <span className="font-medium text-gray-800 whitespace-normal break-words line-clamp-2">
          {info.getValue()}
        </span>
      ),
      size: 60,
    },
    {
      header: 'Avatar',
      accessorKey: 'avatar',
      cell: (info: CellContext<UserResponse, string>) => {
        const user = info.row.original;
        return (
          <Avatar
            image={info.getValue()}
            shape="circle"
            size="large"
            label={getDefaultAvatar(user.full_name)}
          />
        );
      },

      size: 20,
    },
    {
      header: 'Email',
      accessorKey: 'email',
      cell: (info: CellContext<UserResponse, string>) => (
        <span className="text-gray-500 whitespace-normal break-words line-clamp-2">
          {info.getValue() || 'Updating...'}
        </span>
      ),
      size: 70,
    },
    {
      header: 'Phone',
      accessorKey: 'phone',
      cell: (info: CellContext<UserResponse, string>) => (
        <span className="text-gray-500">{info.getValue() || 'Updating...'}</span>
      ),
      size: 50,
    },
    {
      header: 'Birthday',
      accessorKey: 'birthday',
      cell: (info: CellContext<UserResponse, string | number | null>) => (
        <span className="text-gray-500">
          {info.getValue() ? dayjs(info.getValue()).format('DD/MM/YYYY') : 'Update later'}
        </span>
      ),
      size: 20,
    },
    {
      header: 'Sex',
      accessorKey: 'sex',
      cell: (info: CellContext<UserResponse, string>) => (
        <span className="text-gray-500">{info.getValue() || 'Updating...'}</span>
      ),
      size: 20,
    },
    {
      header: 'Role',
      accessorKey: 'role',
      cell: (info: CellContext<UserResponse, string>) => (
        <span className="text-gray-500">{info.getValue() || 'Updating...'}</span>
      ),
      size: 20,
    },
    {
      header: 'Status',
      accessorKey: 'status',
      size: 50,
      cell: (info: CellContext<UserResponse, string>) => {
        const current = (info.getValue() as 'ACTIVE' | 'BANNED' | undefined) ?? 'ACTIVE';
        const disabled = savingId === info.row.original.id;

        const onChange = (e: DropdownChangeEvent) => {
          const next = e.value as 'ACTIVE' | 'BANNED';
          if (next === current) return;

          confirmDialog({
            header: 'Confirm',
            message: `Change status from ${current.toLowerCase()} to ${next.toLowerCase()}?`,
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Yes',
            rejectLabel: 'No',
            accept: () => handleStatusChange(info.row.original, next),
          });
        };

        return (
          <div className="flex">
            <Dropdown
              value={current}
              options={statusOptions as unknown as { label: string; value: string }[]}
              onChange={onChange}
              className="w-[140px] [&_.p-dropdown-label]:py-1.5 [&_.p-inputtext]:py-1.5"
              disabled={disabled}
              appendTo={document.body}
              panelClassName="z-50"
            />
            {disabled && <i className="pi pi-spinner pi-spin text-gray-500" />}
          </div>
        );
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      accessorKey: 'id',
      cell: (info: CellContext<UserResponse, number>) => (
        <div className="flex justify-center gap-2">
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
    data: users,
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
      {users.length === 0 ? (
        <EmptyTable columns={columns.length} />
      ) : (
        <table className="w-full table-fixed text-sm border-separate border-spacing-y-2">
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
                  <td key={cell.id} className="p-4 align-top">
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

export default UserTable;
