import { useEffect, useMemo, useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import { Slider, type SliderChangeEvent } from 'primereact/slider';
import { useLocation, useNavigate } from 'react-router-dom';
import { debounce } from 'lodash';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../../common/constants/filter.constants';
import { SnackOrderBy, SnackType } from '../../../../../common/constants/snack.constants';
import { formatVND } from '../../../../../common/helpers/convert.price';
import type { GetSnackRequest } from '../../../../../services/snack/dto/get-snack.request';
import { useSnackCinemaQuery } from '../../../../../hooks/use-snack-cinema.query';
import useQueryUpdater from '../../../../../hooks/use-query-updater';
import SnackTable from './snack.table';
import SnackPagination from './snack.pagination';
import { useToast } from '../../../../../hooks/use-toast';

const SnackManagement = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const updateQueryParam = useQueryUpdater();
  const [first, setFirst] = useState(0);
  const toast = useToast();

  // --- init filter from URL ---
  const initialFilter = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return {
      page: Number(params.get('page')) || DEFAULT_PAGE,
      limit: Number(params.get('limit')) || DEFAULT_LIMIT,
      search: params.get('search') || '',
      type: (params.get('type') as SnackType) || undefined,
      min_price: Number(params.get('min_price')) || 0,
      max_price: Number(params.get('max_price')) || 2000000,
      orderBy: (params.get('orderBy') as SnackOrderBy) || SnackOrderBy.LATEST,
    } satisfies GetSnackRequest;
  }, [location.search]);

  const [search, setSearch] = useState(initialFilter.search);
  const [filter, setFilter] = useState<GetSnackRequest>(initialFilter);

  // --- API ---
  const { data: snacks, isLoading, isError, error, refetch } = useSnackCinemaQuery(filter);

  const snackType = useMemo(
    () => [
      { name: 'POPCORN', code: SnackType.POPCORN },
      { name: 'DRINK', code: SnackType.DRINK },
      { name: 'COMBO', code: SnackType.COMBO },
    ],
    []
  );

  // --- sync first ---
  useEffect(() => {
    const calculatedFirst = (filter.page - 1) * filter.limit;
    if (first !== calculatedFirst) setFirst(calculatedFirst);
  }, [filter.page, filter.limit, first]);

  // --- pagination ---
  const onPageChange = (event: { first: number; rows: number }) => {
    setFirst(event.first);
    const newPage = Math.floor(event.first / event.rows) + 1;

    if (newPage !== filter.page || event.rows !== filter.limit) {
      setFilter(prev => ({ ...prev, page: newPage, limit: event.rows }));
      updateQueryParam({ page: newPage, limit: event.rows });
    }
  };

  // --- search debounce ---
  const handleSearch = useMemo(
    () =>
      debounce((value: string) => {
        setFilter(prev => ({ ...prev, page: DEFAULT_PAGE, search: value }));
        updateQueryParam({ search: value, page: DEFAULT_PAGE });
      }, 500),
    []
  );

  useEffect(() => {
    return () => handleSearch.cancel();
  }, [handleSearch]);

  const onTypeChange = (value: SnackType | undefined) => {
    setFilter(prev => ({ ...prev, type: value, page: DEFAULT_PAGE }));
    updateQueryParam({ type: value || '', page: DEFAULT_PAGE });
  };

  const onPriceChange = (e: SliderChangeEvent) => {
    const val = e.value as number[];
    if (val[0] < val[1]) {
      setFilter(prev => ({ ...prev, min_price: val[0], max_price: val[1], page: DEFAULT_PAGE }));
      updateQueryParam({ min_price: val[0], max_price: val[1], page: DEFAULT_PAGE });
    }
  };

  const clearFilter = () => {
    const resetFilter: GetSnackRequest = {
      page: DEFAULT_PAGE,
      limit: DEFAULT_LIMIT,
      search: '',
      min_price: 0,
      max_price: 2000000,
      type: undefined,
      orderBy: SnackOrderBy.LATEST,
    };

    setSearch('');
    setFilter(resetFilter);
    updateQueryParam({
      page: DEFAULT_PAGE,
      limit: DEFAULT_LIMIT,
      search: '',
      min_price: 0,
      max_price: 2000000,
      type: '',
      orderBy: SnackOrderBy.LATEST,
    });
  };

  const showingText = useMemo(() => {
    const total = snacks?.total ?? 0;
    const rows = filter.limit || DEFAULT_LIMIT;
    const start = total === 0 ? 0 : first + 1;
    const end = Math.min(first + rows, total);
    return `Showing ${start} - ${end} of ${total}`;
  }, [snacks?.total, filter.limit, first]);

  // --- handle error ---
  useEffect(() => {
    if (isError) {
      toast.current?.show({
        severity: 'error',
        summary: 'Load Failed',
        detail: error?.message || 'An error occurred while loading snacks.',
        life: 3000,
      });
    }
  }, [isError, error, toast]);

  return (
    <div className="flex flex-col gap-4 p-4 bg-white rounded-lg shadow-md">
      {/* Inline Error Message */}
      {isError && (
        <div className="rounded-md border border-red-200 bg-red-50 text-red-700 p-4 flex items-center justify-between">
          <div>
            <strong className="block">Failed to load data</strong>
            <span>{error?.message || 'Please try again later.'}</span>
          </div>
          <Button label="Retry" icon="pi pi-refresh" className="p-2" onClick={() => refetch?.()} />
        </div>
      )}

      {/* Search + Filter */}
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
              disabled={isLoading}
            />
          </IconField>
        </div>

        {/* Filter type + Clear */}
        <div className="flex-1 flex items-center gap-2">
          <Dropdown
            options={snackType}
            optionLabel="name"
            optionValue="code"
            value={filter.type}
            onChange={e => onTypeChange(e.value)}
            placeholder="All Types"
            className="[&_.p-dropdown-label]:py-1.5 [&_.p-inputtext]:py-1.5 w-[50%]"
            disabled={isLoading}
          />
          <Button
            label="Clear"
            icon="pi pi-filter-slash"
            className="p-1.5 w-[50%]"
            onClick={clearFilter}
            disabled={isLoading}
          />
        </div>
      </div>

      {/* Price Filter */}
      <div className="flex flex-col md:flex-row items-center gap-4 w-full">
        <div className="flex flex-col w-full mx-2">
          <div className="flex gap-5 text-sm mb-2">
            <span>From: {formatVND(filter.min_price ?? 0)}</span>
            <span>To: {formatVND(filter.max_price ?? 0)}</span>
          </div>
          <Slider
            value={[filter.min_price ?? 0, filter.max_price ?? 0]}
            onChange={onPriceChange}
            range
            min={0}
            max={2000000}
            step={50000}
            className="w-full"
            disabled={isLoading}
          />
        </div>
      </div>

      {/* Summary + Create */}
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm text-gray-500">{showingText}</span>
        <Button
          label="Create Snack"
          icon="pi pi-plus"
          className="py-1.5 bg-slate-950 hover:bg-slate-800 transition-colors"
          onClick={() => navigate('/admin/snacks/create')}
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        {!isError ? (
          <SnackTable loading={isLoading} rows={filter.limit} snacks={snacks?.snacks || []} />
        ) : (
          <div className="text-center text-sm text-gray-500 py-8">Cannot display data.</div>
        )}
      </div>

      {/* Pagination */}
      <div className="flex justify-center mt-4">
        <SnackPagination
          first={first}
          rows={filter.limit}
          totalRecords={snacks?.total || 0}
          onPageChange={onPageChange}
        />
      </div>
    </div>
  );
};

export default SnackManagement;
