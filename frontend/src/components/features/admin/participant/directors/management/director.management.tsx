import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { InputText } from 'primereact/inputtext';
import CountryDropdown from '../../../../../ui/dropdown/country.dropdown';
import { Button } from 'primereact/button';
import { useNavigate, useLocation } from 'react-router-dom';
import emojiFlags, { type CountryData } from 'emoji-flags';
import { useEffect, useMemo, useState } from 'react';
import DirectorTable from './director.table';
import DirectorPagination from './director.pagination';
import type { GetParticipantRequest } from '../../../../../../services/participant/dto/get-participant.request';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../../../common/constants/filter.constants';
import { ParticipantType } from '../../../../../../common/constants/participant.constant';
import { useParticipantQuery } from '../../../../../../hooks/use-participant.query';
import type { DropdownChangeEvent } from 'primereact/dropdown';
import useQueryUpdater from '../../../../../../hooks/use-query-updater';
import { debounce } from 'lodash';

enum TypeMinMax {
  MIN = 'min',
  MAX = 'max',
}

const DirectorManagement = () => {
  const [first, setFirst] = useState(0);
  const [countries, setCountries] = useState<CountryData[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<CountryData | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const updateQueryParam = useQueryUpdater();

  // Init filter from URL
  const initialFilter = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return {
      page: Number(params.get('page')) || DEFAULT_PAGE,
      limit: Number(params.get('limit')) || DEFAULT_LIMIT,
      search: params.get('search') || '',
      min_age: params.get('min_age') ? Number(params.get('min_age')) : undefined,
      max_age: params.get('max_age') ? Number(params.get('max_age')) : undefined,
      min_height: params.get('min_height') ? Number(params.get('min_height')) : undefined,
      max_height: params.get('max_height') ? Number(params.get('max_height')) : undefined,
      country_code: params.get('country_code') || null,
      type: ParticipantType.DIRECTOR,
    } as GetParticipantRequest;
  }, [location.search]);

  // State
  const [filter, setFilter] = useState<GetParticipantRequest>(initialFilter);
  const [search, setSearch] = useState(initialFilter.search || '');

  // Fetch data
  const { data: directors, isLoading } = useParticipantQuery(filter);

  // Load countries
  useEffect(() => {
    const dataCountry: CountryData[] = emojiFlags.data;
    setCountries(dataCountry);
    if (initialFilter.country_code) {
      const country = dataCountry.find(c => c.code === initialFilter.country_code);
      if (country) setSelectedCountry(country);
    }
  }, [initialFilter.country_code]);

  // Sync paginator
  useEffect(() => {
    const calculatedFirst = (filter.page ?? DEFAULT_PAGE - 1) * (filter.limit ?? DEFAULT_LIMIT);
    if (first !== calculatedFirst) setFirst(calculatedFirst);
  }, [filter.page, filter.limit, first]);

  // Search debounce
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

  useEffect(() => {
    return () => handleSearch.cancel();
  }, []);

  // Age & Height change
  const onAgeChange = (value: number, type: TypeMinMax) => {
    const newFilter = {
      ...filter,
      [type === TypeMinMax.MIN ? 'min_age' : 'max_age']: value || undefined,
      page: DEFAULT_PAGE,
    };
    setFilter(newFilter);
    updateQueryParam({
      min_age: newFilter.min_age,
      max_age: newFilter.max_age,
      page: DEFAULT_PAGE,
    });
  };

  const onHeightChange = (value: number, type: TypeMinMax) => {
    const newFilter = {
      ...filter,
      [type === TypeMinMax.MIN ? 'min_height' : 'max_height']: value || undefined,
      page: DEFAULT_PAGE,
    };
    setFilter(newFilter);
    updateQueryParam({
      min_height: newFilter.min_height,
      max_height: newFilter.max_height,
      page: DEFAULT_PAGE,
    });
  };

  // Country change
  const onCountryChange = (e: DropdownChangeEvent) => {
    const country = e.value;
    setSelectedCountry(country);
    setFilter(prev => ({
      ...prev,
      country_code: country?.code,
      page: DEFAULT_PAGE,
    }));
    updateQueryParam({ country_code: country?.code || '', page: DEFAULT_PAGE });
  };

  // Pagination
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

  // Clear filter
  const clearFilter = () => {
    const resetFilter: GetParticipantRequest = {
      page: DEFAULT_PAGE,
      limit: DEFAULT_LIMIT,
      search: '',
      min_age: undefined,
      max_age: undefined,
      min_height: undefined,
      max_height: undefined,
      country_code: undefined,
      type: ParticipantType.DIRECTOR,
    };
    setFilter(resetFilter);
    setSearch('');
    setSelectedCountry(null);
    updateQueryParam({
      page: DEFAULT_PAGE,
      limit: DEFAULT_LIMIT,
      search: '',
      min_age: '',
      max_age: '',
      min_height: '',
      max_height: '',
      country_code: '',
    });
  };

  // Showing text
  const showingText = useMemo(() => {
    const total = directors?.total ?? 0;
    const rows = filter.limit || DEFAULT_LIMIT;
    const start = total === 0 ? 0 : first + 1;
    const end = Math.min(first + rows, total);
    return `Showing ${start} - ${end} of ${total}`;
  }, [directors?.total, filter.limit, first]);

  return (
    <div className="flex flex-col gap-4 p-4 bg-white rounded-lg shadow-md">
      {/* 🔎 Search + Country + Clear */}
      <div className="flex flex-col md:flex-row items-center gap-4">
        <div className="flex-1 w-full">
          <IconField iconPosition="left">
            <InputIcon className="pi pi-search" />
            <InputText
              placeholder="Search Director"
              className="py-1.5 w-full"
              value={search}
              onChange={e => {
                setSearch(e.target.value);
                handleSearch(e.target.value);
              }}
            />
          </IconField>
        </div>

        <div className="flex-1 flex items-center gap-2">
          <CountryDropdown
            countries={countries}
            value={selectedCountry}
            onChange={onCountryChange}
            optionLabel="name"
            filter
            placeholder="All Countries"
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

      {/* Height & Age */}
      <div className="flex flex-col md:flex-row items-center gap-4 w-full">
        <div className="flex-1 flex items-center gap-2">
          <InputText
            placeholder="Min Height"
            className="py-1.5 w-full"
            keyfilter="int"
            maxLength={3}
            onChange={e => onHeightChange(Number(e.target.value), TypeMinMax.MIN)}
            value={filter.min_height?.toString() || ''}
          />
          <InputText
            placeholder="Max Height"
            className="py-1.5 w-full"
            keyfilter="int"
            maxLength={3}
            onChange={e => onHeightChange(Number(e.target.value), TypeMinMax.MAX)}
            value={filter.max_height?.toString() || ''}
          />
        </div>

        <div className="flex-1 flex items-center gap-2">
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
      </div>

      {/* Table header */}
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm text-gray-500">{showingText}</span>
        <Button
          label="Create Director"
          icon="pi pi-plus"
          className="py-1.5 bg-slate-950 hover:bg-slate-800 transition-colors"
          onClick={() => navigate('/admin/directors/create')}
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <DirectorTable
          loading={isLoading}
          rows={filter.limit || DEFAULT_LIMIT}
          directors={directors?.participants || []}
        />
      </div>

      {/* Pagination */}
      <div className="flex justify-center mt-4">
        <DirectorPagination
          first={first}
          rows={filter.limit || DEFAULT_LIMIT}
          totalRecords={directors?.total || 0}
          onPageChange={onPageChange}
        />
      </div>
    </div>
  );
};

export default DirectorManagement;
