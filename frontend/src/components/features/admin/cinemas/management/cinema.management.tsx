import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { Dropdown, type DropdownChangeEvent } from 'primereact/dropdown';
import { useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import CinemaTable from './cinema.table';
import CinemaPagination from './cinema.pagination';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../../common/constants/filter.constants';
import type { GetCinemaRequest } from '../../../../../services/cinema/dto/get-cinema.request';
import { useCinemaQuery } from '../../../../../hooks/use-cinema.query';
import { CinemaOrderBy } from '../../../../../common/constants/cinema.constant';
import useQueryUpdater from '../../../../../hooks/use-query-updater';
import { debounce } from 'lodash';
export interface Province {
  province: string;
}
const CinemaManagement = () => {
  const [first, setFirst] = useState(0);
  const [listProvinces, setListProvinces] = useState<Province[]>([]);

  const navigate = useNavigate();
  const updateQueryParam = useQueryUpdater();
  const location = useLocation();

  // init filter by location search (url)
  const initialFilter = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return {
      page: Number(params.get('page')) || DEFAULT_PAGE,
      limit: Number(params.get('limit')) || DEFAULT_LIMIT,
      search: params.get('search') || undefined,
      province: params.get('province') || undefined,
      is_active:
        params.get('is_active') === 'true'
          ? true
          : params.get('is_active') === 'false'
            ? false
            : undefined,
      orderBy: CinemaOrderBy.LATEST,
    };
  }, [location.search]);

  // Filter state
  const [filter, setFilter] = useState<GetCinemaRequest>(initialFilter);

  const [debouncedFilter, setDebouncedFilter] = useState(filter);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedFilter(filter);
    }, 500);

    return () => clearTimeout(handler);
  }, [filter]);

  useEffect(() => {
    const calculatedFirst = (filter.page - 1) * filter.limit;
    if (first !== calculatedFirst) {
      setFirst(calculatedFirst);
    }
  }, [filter.page, filter.limit, first]);

  // fetch cinema
  const { data: cinemas, isLoading } = useCinemaQuery(debouncedFilter);

  useEffect(() => {
    const fetchProvince = async () => {
      try {
        const res = await fetch('https://vietnamlabs.com/api/vietnamprovince');
        const json = await res.json();
        const data: Province[] = (json?.data ?? []).map((p: Province) => ({
          province: p.province,
        }));
        setListProvinces(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchProvince();
  }, []);

  const onPageChange = (event: { first: number; rows: number }) => {
    setFirst(event.first);
    const newPage = Math.floor(event.first / event.rows) + 1;
    if (newPage !== filter.page || event.rows !== filter.limit) {
      setFilter(prev => ({
        ...prev,
        page: newPage,
        limit: event.rows,
      }));
    }

    updateQueryParam({
      page: newPage,
      limit: event.rows,
    });
  };

  // search change (debounced)
  const onSearchChange = useMemo(
    () =>
      debounce((value: string) => {
        setFilter(prev => ({
          ...prev,
          page: DEFAULT_PAGE,
          search: value,
        }));
        updateQueryParam({ search: value, page: DEFAULT_PAGE });
      }, 500),
    []
  );

  // Cleanup debounce khi unmount
  useEffect(() => {
    return () => {
      onSearchChange.cancel();
    };
  }, []);

  const onProvinceChange = (value: DropdownChangeEvent) => {
    setFilter(prev => ({
      ...prev,
      province: value.value ?? undefined,
    }));

    updateQueryParam({ province: value.value });
  };

  const onStatusChange = (value: DropdownChangeEvent) => {
    setFilter(prev => ({
      ...prev,
      is_active: value.value ?? undefined,
      page: DEFAULT_PAGE,
    }));

    updateQueryParam({ is_active: value.value });
  };

  const clearFilter = () => {
    const clearedFilter = {
      page: DEFAULT_PAGE,
      limit: DEFAULT_LIMIT,
      search: undefined,
      province: undefined,
      orderBy: CinemaOrderBy.LATEST,
      is_active: undefined,
    };

    setFilter(clearedFilter);
    setFirst(0);

    // Clear all query params
    const params = new URLSearchParams();
    params.set('page', DEFAULT_PAGE.toString());
    params.set('limit', DEFAULT_LIMIT.toString());
    navigate({ search: params.toString() });
  };

  const showingText = useMemo(() => {
    const total = cinemas?.total ?? 0;
    const rows = filter.limit || DEFAULT_LIMIT;
    const start = total === 0 ? 0 : first + 1;
    const end = Math.min(first + rows, total);
    return `Showing ${start} - ${end} of ${total}`;
  }, [cinemas?.total, filter.limit, first]);

  return (
    <div className="flex flex-col gap-4 p-4 bg-white rounded-lg shadow-md">
      {/* search + filter */}
      <div className="flex flex-col md:flex-row items-center gap-4">
        {/* search */}
        <div className="flex-1 w-full">
          <IconField iconPosition="left">
            <InputIcon className="pi pi-search" />
            <InputText
              placeholder="Search cinema"
              className="py-1.5 w-full"
              onChange={e => onSearchChange(e.target.value)}
              value={filter.search || ''}
            />
          </IconField>
        </div>

        {/* filter province + status + clear */}
        <div className="flex-1 flex items-center gap-2">
          <Dropdown
            value={filter.province}
            options={listProvinces}
            optionLabel="province"
            optionValue="province"
            onChange={onProvinceChange}
            placeholder="Select Province"
            filter
            showClear
            className="[&_.p-dropdown-label]:py-1.5 [&_.p-inputtext]:py-1.5 w-2/5"
          />

          <Dropdown
            value={filter.is_active}
            options={[
              { label: 'Active', value: true },
              { label: 'Inactive', value: false },
            ]}
            onChange={onStatusChange}
            placeholder="Select Status"
            className="[&_.p-dropdown-label]:py-1.5 [&_.p-inputtext]:py-1.5 w-2/5"
          />

          <Button
            label="Clear"
            icon="pi pi-filter-slash"
            className="p-1.5 w-1/4"
            onClick={clearFilter}
          />
        </div>
      </div>

      {/* show quantity + create */}
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm text-gray-500">
          <span className="text-sm text-gray-500">{showingText}</span>
        </span>
        <Button
          label="Create Cinema"
          icon="pi pi-plus"
          className="py-1.5 bg-slate-950 hover:bg-slate-800 transition-colors"
          onClick={() => navigate('/admin/cinemas/create')}
        />
      </div>

      {/* Table section */}
      <div className="overflow-x-auto">
        <CinemaTable
          loading={isLoading}
          rows={filter.limit || DEFAULT_LIMIT}
          cinemas={cinemas?.cinemas || []}
        />
      </div>

      {/* Pagination */}
      <div className="flex justify-center mt-4">
        <CinemaPagination
          first={first}
          rows={filter.limit || DEFAULT_LIMIT}
          totalRecords={cinemas?.total || 0}
          onPageChange={onPageChange}
        />
      </div>
    </div>
  );
};

export default CinemaManagement;
