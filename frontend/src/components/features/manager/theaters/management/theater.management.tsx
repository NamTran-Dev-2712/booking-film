import { useEffect, useMemo, useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import {
  DEFAULT_LIMIT,
  DEFAULT_PAGE,
  FilterOrderBy,
} from '../../../../../common/constants/filter.constants';
import type { GetTheaterRequest } from '../../../../../services/theater/dto/get-theater.request';
import { debounce } from 'lodash';
import TheaterTable from './theater.table';
import TheaterPagination from './theater.pagination';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTheaterQuery } from '../../../../../hooks/use-theater.query';
import useQueryUpdater from '../../../../../hooks/use-query-updater';

interface SortOption {
  name: string;
  code: FilterOrderBy;
}

const TheaterManagement = () => {
  const [first, setFirst] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();
  const updateQueryParam = useQueryUpdater();

  // ======== INIT FILTER FROM URL ========
  const initialFilter = useMemo(() => {
    const params = new URLSearchParams(location.search);

    return {
      page: Number(params.get('page')) || DEFAULT_PAGE,
      limit: Number(params.get('limit')) || DEFAULT_LIMIT,
      name: params.get('name') || '',
      sort: (params.get('sort') as FilterOrderBy) || FilterOrderBy.ALL,
    };
  }, [location.search]);

  // ======== STATE ========
  const [search, setSearch] = useState(initialFilter.name);
  const [filter, setFilter] = useState<GetTheaterRequest>(initialFilter);

  // ======== FETCH THEATER ========
  const { data: theaters, isLoading } = useTheaterQuery(filter);

  // ======== OPTIONS ========
  const sortOptions: SortOption[] = [
    { name: 'All', code: FilterOrderBy.ALL },
    { name: 'Newest', code: FilterOrderBy.NEWEST },
    { name: 'Oldest', code: FilterOrderBy.OLDEST },
  ];

  // ======== PAGE SYNC ========
  useEffect(() => {
    const calculatedFirst = (filter.page - 1) * filter.limit;
    if (first !== calculatedFirst) {
      setFirst(calculatedFirst);
    }
  }, [filter.page, filter.limit, first]);

  // ======== HANDLERS ========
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

  const onSortChange = (value: SortOption) => {
    setFilter(prev => ({
      ...prev,
      sort: value.code,
      page: DEFAULT_PAGE,
    }));
    updateQueryParam({ sort: value.code, page: DEFAULT_PAGE });
  };

  // ======== DEBOUNCED SEARCH ========
  const handleSearch = useMemo(
    () =>
      debounce((value: string) => {
        setFilter(prev => ({
          ...prev,
          page: DEFAULT_PAGE,
          name: value,
        }));
        updateQueryParam({ name: value, page: DEFAULT_PAGE });
      }, 500),
    []
  );

  // Cleanup debounce khi unmount
  useEffect(() => {
    return () => {
      handleSearch.cancel();
    };
  }, []);

  return (
    <div className="flex flex-col gap-4 p-4 bg-white rounded-lg shadow-md">
      {/* Filter and create section */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto flex-1">
          {/* Search */}
          <div className="flex-1">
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

          {/* Sort */}
          <div className="flex-1">
            <Dropdown
              value={filter.sort}
              onChange={e => onSortChange(e.value)}
              options={sortOptions}
              optionLabel="name"
              editable
              placeholder="Sort Theaters"
              className="[&_.p-dropdown-label]:py-1.5 [&_.p-inputtext]:py-1.5 w-full"
            />
          </div>
        </div>

        {/* Create button */}
        <Button
          label="Create Theater"
          icon="pi pi-plus"
          className="py-1.5 bg-slate-950 hover:bg-slate-800 transition-colors w-full md:w-auto"
          onClick={() => navigate('/manager/theaters/create')}
        />
      </div>

      {/* Table section */}
      <div className="overflow-x-auto">
        <TheaterTable loading={isLoading} rows={filter.limit} theaters={theaters?.theaters || []} />
      </div>

      {/* Pagination */}
      <div className="flex justify-center mt-4">
        <TheaterPagination
          first={first}
          rows={filter.limit}
          totalRecords={theaters?.total || 0}
          onPageChange={onPageChange}
        />
      </div>
    </div>
  );
};

export default TheaterManagement;
