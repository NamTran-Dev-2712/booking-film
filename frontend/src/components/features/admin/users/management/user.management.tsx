import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { debounce } from 'lodash';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../../common/constants/filter.constants';
import { Status } from '../../../../../common/constants/status.constants';
import UserPagination from './user.pagination';
import UserTable from './user.table';
import type { GetUserRequest } from '../../../../../services/user/dto/get-user.request';
import { useUserQuery } from '../../../../../hooks/use-user.query';
import useQueryUpdater from '../../../../../hooks/use-query-updater';

enum TypeMinMax {
  MIN = 'min',
  MAX = 'max',
}

const UserManagement = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const updateQueryParam = useQueryUpdater();
  const [first, setFirst] = useState(0);

  // get query from URL
  const initialFilter = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return {
      page: Number(params.get('page')) || DEFAULT_PAGE,
      limit: Number(params.get('limit')) || DEFAULT_LIMIT,
      search: params.get('search') || '',
      min_age: params.get('min_age') ? Number(params.get('min_age')) : undefined,
      max_age: params.get('max_age') ? Number(params.get('max_age')) : undefined,
      role: params.get('role') || undefined,
      sex: params.get('sex') || undefined,
      status: params.get('status') || undefined,
    } as GetUserRequest;
  }, [location.search]);

  // Filter state
  const [search, setSearch] = useState(initialFilter.search);
  const [filter, setFilter] = useState<GetUserRequest>(initialFilter);

  // Fetch users
  const { data: users, isLoading } = useUserQuery(filter);

  // Sync pagination
  useEffect(() => {
    const calculatedFirst = (filter.page - 1) * filter.limit;
    if (first !== calculatedFirst) {
      setFirst(calculatedFirst);
    }
  }, [filter.page, filter.limit, first]);

  // Filter options
  const statusOptions = [
    { name: 'Active', code: Status.Active },
    { name: 'Banned', code: Status.Banded },
  ];

  const sexOptions = [
    { name: 'Male', code: 'MALE' },
    { name: 'Female', code: 'FEMALE' },
  ];

  const roleOptions = [
    { name: 'Manager', code: 'MANAGER' },
    { name: 'User', code: 'USER' },
  ];

  // Debounced search
  const handleSearch = useMemo(
    () =>
      debounce((value: string) => {
        setFilter(prev => ({
          ...prev,
          search: value,
          page: DEFAULT_PAGE,
        }));
        updateQueryParam({ search: value, page: DEFAULT_PAGE });
      }, 500),
    []
  );

  // Cleanup debounce
  useEffect(() => {
    return () => handleSearch.cancel();
  }, [handleSearch]);

  // Pagination change
  const onPageChange = (event: { first: number; rows: number }) => {
    setFirst(event.first);
    const newPage = Math.floor(event.first / event.rows) + 1;

    if (newPage !== filter.page || event.rows !== filter.limit) {
      setFilter(prev => ({
        ...prev,
        page: newPage,
        limit: event.rows,
      }));
      updateQueryParam({ page: newPage, limit: event.rows });
    }
  };

  // Age filter change
  const onAgeChange = (value: number, type: TypeMinMax) => {
    const newFilter = {
      ...filter,
      min_age: type === TypeMinMax.MIN ? value || undefined : filter.min_age,
      max_age: type === TypeMinMax.MAX ? value || undefined : filter.max_age,
      page: DEFAULT_PAGE,
    };
    setFilter(newFilter);
    updateQueryParam({
      min_age: newFilter.min_age,
      max_age: newFilter.max_age,
      page: DEFAULT_PAGE,
    });
  };

  // Dropdown change
  const onDropdownChange = (key: keyof GetUserRequest, value: string | undefined) => {
    const newFilter = {
      ...filter,
      [key]: value,
      page: DEFAULT_PAGE,
    };
    setFilter(newFilter);
    updateQueryParam({ [key]: value, page: DEFAULT_PAGE });
  };

  // Clear filter
  const clearFilter = () => {
    const cleared = {
      page: DEFAULT_PAGE,
      limit: DEFAULT_LIMIT,
      search: '',
      max_age: undefined,
      min_age: undefined,
      role: undefined,
      sex: undefined,
      status: undefined,
    };
    setFilter(cleared);
    setSearch('');
    updateQueryParam(cleared);
  };

  return (
    <div className="flex flex-col gap-4 p-4 bg-white rounded-lg shadow-md">
      {/* Search + Filters */}
      <div className="flex flex-col md:flex-row items-center gap-4">
        {/* Search */}
        <div className="flex-1 w-full">
          <IconField iconPosition="left">
            <InputIcon className="pi pi-search"></InputIcon>
            <InputText
              placeholder="Search"
              className="py-1.5 w-full"
              onChange={e => {
                handleSearch(e.target.value);
                setSearch(e.target.value);
              }}
              value={search}
            />
          </IconField>
        </div>

        {/* Sex */}
        <div className="flex-1">
          <Dropdown
            value={filter.sex ? sexOptions.find(opt => opt.code === filter.sex) : null}
            onChange={e => onDropdownChange('sex', e.value.code)}
            options={sexOptions}
            optionLabel="name"
            placeholder="Select Sex"
            className="[&_.p-dropdown-label]:py-1.5 [&_.p-inputtext]:py-1.5 w-full"
          />
        </div>

        {/* Status */}
        <div className="flex-1">
          <Dropdown
            value={filter.status ? statusOptions.find(opt => opt.code === filter.status) : null}
            onChange={e => onDropdownChange('status', e.value.code)}
            options={statusOptions}
            optionLabel="name"
            placeholder="Select Status"
            className="[&_.p-dropdown-label]:py-1.5 [&_.p-inputtext]:py-1.5 w-full"
          />
        </div>

        {/* Role */}
        <div className="flex-1">
          <Dropdown
            value={filter.role ? roleOptions.find(opt => opt.code === filter.role) : null}
            onChange={e => onDropdownChange('role', e.value.code)}
            options={roleOptions}
            optionLabel="name"
            placeholder="Select Role"
            className="[&_.p-dropdown-label]:py-1.5 [&_.p-inputtext]:py-1.5 w-full"
          />
        </div>
      </div>

      {/* Age filter + Clear */}
      <div className="flex flex-col md:flex-row items-center gap-4 w-full">
        <div className="flex flex-1 items-center gap-2">
          <InputText
            placeholder="Min Age"
            className="py-1.5 w-full"
            keyfilter="int"
            maxLength={3}
            onChange={e => onAgeChange(Number(e.target.value), TypeMinMax.MIN)}
            value={filter.min_age?.toString() || ''}
          />
          <InputText
            placeholder="Max Age"
            className="py-1.5 w-full"
            keyfilter="int"
            maxLength={3}
            onChange={e => onAgeChange(Number(e.target.value), TypeMinMax.MAX)}
            value={filter.max_age?.toString() || ''}
          />
        </div>

        <Button
          label="Clear"
          icon="pi pi-filter-slash"
          className="p-1.5 w-[20%]"
          onClick={clearFilter}
        />
      </div>

      {/* Header info */}
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm text-gray-500">
          Showing {users?.users?.length || 0} of {users?.total || 0}
        </span>
        <Button
          label="Create User"
          icon="pi pi-plus"
          className="py-1.5 bg-slate-950 hover:bg-slate-800 transition-colors"
          onClick={() => navigate('/admin/users/create')}
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <UserTable
          loading={isLoading}
          rows={filter.limit || DEFAULT_LIMIT}
          users={users?.users || []}
        />
      </div>

      {/* Pagination */}
      <div className="flex justify-center mt-4">
        <UserPagination
          first={first}
          rows={filter.limit || DEFAULT_LIMIT}
          totalRecords={users?.total || 0}
          onPageChange={onPageChange}
        />
      </div>
    </div>
  );
};

export default UserManagement;
