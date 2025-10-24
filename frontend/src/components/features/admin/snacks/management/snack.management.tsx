import { useEffect, useMemo, useState } from 'react';
import { Slider, type SliderChangeEvent } from 'primereact/slider';
import { debounce } from 'lodash';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../../common/constants/filter.constants';
import { formatVND } from '../../../../../common/helpers/convert.price';
import { SnackOrderBy, SnackType } from '../../../../../common/constants/snack.constants';
import type { GetSnackRequest } from '../../../../../services/snack/dto/get-snack.request';
import { useSnackQuery } from '../../../../../hooks/use-snack.query';
import useQueryUpdater from '../../../../../hooks/use-query-updater';
import { useNavigate, useLocation } from 'react-router-dom';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { Button } from 'primereact/button';
import SnackTable from './snack.table';
import SnackPagination from './snack.pagination';

const SnackManagement = () => {
  const [first, setFirst] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();
  const updateQueryParam = useQueryUpdater();

  // init filter
  const initialFilter = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return {
      page: Number(params.get('page')) || DEFAULT_PAGE,
      limit: Number(params.get('limit')) || DEFAULT_LIMIT,
      search: params.get('search') || '',
      min_price: Number(params.get('min_price')) || 0,
      max_price: Number(params.get('max_price')) || 2000000,
      type: (params.get('type') as SnackType) || undefined,
      orderBy: (params.get('orderBy') as SnackOrderBy) || SnackOrderBy.LATEST,
    } as GetSnackRequest;
  }, [location.search]);

  // state
  const [filter, setFilter] = useState<GetSnackRequest>(initialFilter);
  const [search, setSearch] = useState(initialFilter.search || '');
  const [priceRange, setPriceRange] = useState<[number, number]>([
    initialFilter.min_price ?? 0,
    initialFilter.max_price ?? 2000000,
  ]);

  // fetch snacks
  const { data: snacks, isLoading } = useSnackQuery(filter);

  // sync paginator when reload
  useEffect(() => {
    const calculatedFirst = (filter.page - 1) * filter.limit;
    if (first !== calculatedFirst) setFirst(calculatedFirst);
  }, [filter.page, filter.limit, first]);

  // debounce for price changes
  useEffect(() => {
    const handler = setTimeout(() => {
      setFilter(prev => ({
        ...prev,
        min_price: priceRange[0],
        max_price: priceRange[1],
        page: DEFAULT_PAGE,
      }));

      updateQueryParam({
        min_price: priceRange[0],
        max_price: priceRange[1],
        page: DEFAULT_PAGE,
      });
    }, 500);

    return () => clearTimeout(handler);
  }, [priceRange]);

  // on slider move (update UI immediately)
  const onPriceChange = (e: SliderChangeEvent) => {
    const val = e.value as number[];
    if (val[0] < val[1]) setPriceRange([val[0], val[1]] as [number, number]);
  };

  // search change (debounced)
  const handleSearch = useMemo(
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
      handleSearch.cancel();
    };
  }, []);

  // pagination, type, clear...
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
    updateQueryParam({ page: newPage, limit: event.rows });
  };

  const snackType = useMemo(
    () => [
      { name: 'POPCORN', code: SnackType.POPCORN },
      { name: 'DRINK', code: SnackType.DRINK },
      { name: 'COMBO', code: SnackType.COMBO },
    ],
    []
  );

  const onTypeChange = (value: SnackType) => {
    setFilter(prev => ({
      ...prev,
      type: value,
      page: DEFAULT_PAGE,
    }));
    updateQueryParam({ type: value, page: DEFAULT_PAGE });
  };

  const clearFilter = () => {
    const resetFilter: GetSnackRequest = {
      page: DEFAULT_PAGE,
      limit: DEFAULT_LIMIT,
      search: '',
      min_price: 0,
      max_price: 2000000,
      orderBy: SnackOrderBy.LATEST,
      type: undefined,
    };
    setFilter(resetFilter);
    setSearch('');
    setPriceRange([0, 2000000]);
    updateQueryParam({
      page: DEFAULT_PAGE,
      limit: DEFAULT_LIMIT,
      search: '',
      min_price: 0,
      max_price: 2000000,
      orderBy: SnackOrderBy.LATEST,
      type: '',
    });
  };

  const showingText = useMemo(() => {
    const total = snacks?.total ?? 0;
    const rows = filter.limit || DEFAULT_LIMIT;
    const start = total === 0 ? 0 : first + 1;
    const end = Math.min(first + rows, total);
    return `Showing ${start} - ${end} of ${total}`;
  }, [snacks?.total, filter.limit, first]);

  return (
    <div className="flex flex-col gap-4 p-4 bg-white rounded-lg shadow-md">
      {/* Filter */}
      <div className="flex flex-col md:flex-row items-center gap-4">
        {/* Search */}
        <div className="flex-1 w-full">
          <IconField iconPosition="left">
            <InputIcon className="pi pi-search" />
            <InputText
              placeholder="Search Snack"
              className="py-1.5 w-full"
              value={search}
              onChange={e => {
                setSearch(e.target.value);
                handleSearch(e.target.value);
              }}
            />
          </IconField>
        </div>

        {/* Type + Clear */}
        <div className="flex-1 flex items-center gap-2 w-full">
          <Dropdown
            options={snackType}
            optionLabel="name"
            optionValue="code"
            value={filter.type}
            onChange={e => onTypeChange(e.value)}
            placeholder="All Types"
            className="[&_.p-dropdown-label]:py-1.5 [&_.p-inputtext]:py-1.5 w-[50%]"
          />
          <Button
            label="Clear"
            icon="pi pi-filter-slash"
            className="p-1.5 w-[50%]"
            onClick={clearFilter}
          />
        </div>
      </div>

      {/* Price slider */}
      <div className="flex flex-col md:flex-row items-center gap-4 w-full">
        <div className="flex flex-col w-full mx-2">
          <div className="flex gap-5 text-sm mb-2">
            <span>Từ: {formatVND(priceRange[0])}</span>
            <span>Đến: {formatVND(priceRange[1])}</span>
          </div>
          <Slider
            value={priceRange}
            onChange={onPriceChange}
            range
            min={0}
            max={2000000}
            step={50000}
            className="w-full"
          />
        </div>
      </div>

      {/* Table + Pagination */}
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm text-gray-500">{showingText}</span>
        <Button
          label="Create Snack"
          icon="pi pi-plus"
          className="py-1.5 bg-slate-950 hover:bg-slate-800 transition-colors"
          onClick={() => navigate('/admin/snacks/create')}
        />
      </div>

      <div className="overflow-x-auto">
        <SnackTable
          loading={isLoading}
          rows={filter.limit || DEFAULT_LIMIT}
          snacks={snacks?.snacks || []}
        />
      </div>

      <div className="flex justify-center mt-4">
        <SnackPagination
          first={first}
          rows={filter.limit || DEFAULT_LIMIT}
          totalRecords={snacks?.total || 0}
          onPageChange={onPageChange}
        />
      </div>
    </div>
  );
};

export default SnackManagement;
