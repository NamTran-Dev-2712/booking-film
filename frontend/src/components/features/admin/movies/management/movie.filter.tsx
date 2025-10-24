import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { InputText } from 'primereact/inputtext';
import { useEffect, useMemo, useState } from 'react';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import type { Nullable } from 'primereact/ts-helpers';
import { Button } from 'primereact/button';
import type { GetMovieRequest } from '../../../../../services/movie/dto/get-movie.request';
import type { DropdownChangeEvent } from 'primereact/dropdown';
import { MovieStatus, MovieType, SubType } from '../../../../../common/constants/movie.constant';
import type { CountryResponse } from '../../../../../services/movie/dto/get-movie.response';
import { movieService } from '../../../../../services/movie/movie.service';
import useQueryUpdater from '../../../../../hooks/use-query-updater';
import { debounce } from 'lodash';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../../common/constants/filter.constants';

interface Props {
  filter: GetMovieRequest;
  setFilter: (filter: GetMovieRequest) => void;
}

const MovieFilter = ({ filter, setFilter }: Props) => {
  const [countries, setCountries] = useState<CountryResponse[]>([]);

  // Internal state for filter inputs
  const [search, setSearch] = useState(filter.search);
  const [internalFilter, setInternalFilter] = useState<GetMovieRequest>(filter);
  const updateQueryParam = useQueryUpdater();

  useEffect(() => {
    fetchCountries();
  }, []);

  useEffect(() => {
    const handler = setTimeout(() => {
      setFilter(internalFilter);
    }, 500);

    return () => clearTimeout(handler);
  }, [internalFilter, setFilter]);

  const fetchCountries = async () => {
    const res = await movieService.getFilterInfo();
    if (res.success) {
      setCountries(res.data?.countries ?? []);
    }
  };

  // search change (debounced)
  const onSearchChange = useMemo(
    () =>
      debounce((value: string) => {
        setInternalFilter(prev => ({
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

  const onCountryChange = (code: string | null) => {
    setInternalFilter(prev => ({
      ...prev,
      page: 1,
      country_code: code || undefined,
    }));

    updateQueryParam({ country_code: code || undefined });
  };

  const onStatusChange = (e: DropdownChangeEvent) => {
    setInternalFilter(prev => ({
      ...prev,
      status: e.value?.code || undefined,
    }));

    updateQueryParam({ status: e.value?.code || undefined });
  };

  const onStartDateChange = (value: Nullable<Date>) => {
    setInternalFilter(prev => ({
      ...prev,
      start_date: value || undefined,
    }));

    updateQueryParam({ start_date: value ? value.toISOString() : undefined });
  };

  const onEndDateChange = (value: Nullable<Date>) => {
    setInternalFilter(prev => ({
      ...prev,
      end_date: value || undefined,
    }));

    updateQueryParam({ end_date: value ? value.toISOString() : undefined });
  };

  const onAgeConditionChange = (value: string) => {
    setInternalFilter(prev => ({
      ...prev,
      age_condition: value ? Number(value) : undefined,
    }));

    updateQueryParam({ age_condition: value ? Number(value) : undefined });
  };

  const onMovieTypeChange = (e: DropdownChangeEvent) => {
    setInternalFilter(prev => ({
      ...prev,
      movie_type: e.value?.code || undefined,
    }));

    updateQueryParam({ movie_type: e.value?.code || undefined });
  };

  const onMovieSubTypeChange = (e: DropdownChangeEvent) => {
    setInternalFilter(prev => ({
      ...prev,
      sub_type: e.value?.code || undefined,
    }));

    updateQueryParam({ sub_type: e.value?.code || undefined });
  };

  const clearFilter = () => {
    const resetFilter: GetMovieRequest = {
      page: DEFAULT_PAGE,
      limit: DEFAULT_LIMIT,
      search: undefined,
      country_code: undefined,
      age_condition: undefined,
      start_date: undefined,
      end_date: undefined,
      status: undefined,
      movie_type: undefined,
      sub_type: undefined,
    };

    setInternalFilter(resetFilter);

    updateQueryParam({
      page: DEFAULT_PAGE,
      limit: DEFAULT_LIMIT,
      search: undefined,
      country_code: undefined,
      age_condition: undefined,
      start_date: undefined,
      end_date: undefined,
      status: undefined,
      movie_type: undefined,
      sub_type: undefined,
    });
  };

  const statusOptions = [
    { name: 'Showing', code: MovieStatus.SHOWING },
    { name: 'Inactive', code: MovieStatus.INACTIVE },
    { name: 'Coming Soon', code: MovieStatus.COMING },
  ];

  const movieTypeOptions = [
    { name: '2D', code: MovieType.TWO_D_MOVIE },
    { name: '3D', code: MovieType.THREE_D_MOVIE },
  ];

  const movieSubTypeOptions = [
    { name: 'Dubbing', code: SubType.DUBBING },
    { name: 'VietSub', code: SubType.VIETSUB },
  ];

  return (
    <div className="w-full flex flex-col items-center gap-4">
      {/* filter search, countries and status */}
      <div className="w-full flex flex-col md:flex-row items-center gap-4">
        {/* search */}
        <div className="flex-1 w-full">
          <IconField iconPosition="left">
            <InputIcon className="pi pi-search"></InputIcon>
            <InputText
              placeholder="Search"
              className="py-1.5 w-full"
              value={search || ''}
              onChange={e => {
                onSearchChange(e.target.value);
                setSearch(e.target.value);
              }}
            />
          </IconField>
        </div>

        {/* countries and status */}
        <div className="w-full flex-1 flex items-center gap-2">
          <Dropdown
            value={internalFilter.country_code ?? null}
            onChange={e => onCountryChange(e.value as string | null)}
            options={countries}
            optionLabel="country"
            optionValue="country_code"
            placeholder="All Countries"
            filter
            showClear
            appendTo={document.body}
            className="[&_.p-dropdown-label]:py-1.5 [&_.p-inputtext]:py-1.5 w-[50%]"
          />
          <Dropdown
            value={
              internalFilter.status
                ? statusOptions.find(s => s.code === internalFilter.status)
                : null
            }
            onChange={onStatusChange}
            options={statusOptions}
            optionLabel="name"
            placeholder="Select Status"
            className="[&_.p-dropdown-label]:py-1.5 [&_.p-inputtext]:py-1.5 w-[50%]"
          />
        </div>
      </div>

      {/* filter date range */}
      <div className="w-full flex items-center gap-4">
        <Calendar
          value={internalFilter.start_date || null}
          onChange={e => onStartDateChange(e.value as Nullable<Date>)}
          showIcon
          className="w-[50%]"
          dateFormat="dd/mm/yy"
          placeholder="Start Date"
        />
        <Calendar
          value={internalFilter.end_date || null}
          onChange={e => onEndDateChange(e.value as Nullable<Date>)}
          showIcon
          className="w-[50%]"
          dateFormat="dd/mm/yy"
          placeholder="End Date"
        />
      </div>

      {/* filter age condition, movie type, sub type */}
      <div className="w-full flex flex-col lg:flex-row items-center gap-4">
        {/* age condition and movie type */}
        <div className="w-full flex-1 flex flex-col gap-2">
          <InputText
            id="age-condition"
            aria-describedby="age-condition-help"
            placeholder="Enter age condition"
            keyfilter={'int'}
            maxLength={2}
            className="py-1.5"
            value={internalFilter.age_condition?.toString() || ''}
            onChange={e => onAgeConditionChange(e.target.value)}
          />
        </div>

        {/* movie type and sub type */}
        <div className="w-full flex-1 flex flex-col md:flex-row items-center gap-2">
          <div className="w-full flex-1 flex flex-col gap-2">
            <Dropdown
              value={
                internalFilter.movie_type
                  ? movieTypeOptions.find(mt => mt.code === internalFilter.movie_type)
                  : null
              }
              onChange={onMovieTypeChange}
              options={movieTypeOptions}
              optionLabel="name"
              placeholder="Select Movie Type"
              className="[&_.p-dropdown-label]:py-1.5 [&_.p-inputtext]:py-1.5 w-full"
            />
          </div>

          <div className="w-full flex-1 flex flex-col gap-2">
            <Dropdown
              value={
                internalFilter.sub_type
                  ? movieSubTypeOptions.find(mst => mst.code === internalFilter.sub_type)
                  : null
              }
              onChange={onMovieSubTypeChange}
              options={movieSubTypeOptions}
              optionLabel="name"
              placeholder="Select Movie Sub Type"
              className="[&_.p-dropdown-label]:py-1.5 [&_.p-inputtext]:py-1.5 w-full"
            />
          </div>
        </div>
      </div>

      {/* showing and clear filter */}
      <Button
        label="Clear Filter"
        className="py-1.5"
        icon="pi pi-filter-slash"
        onClick={clearFilter}
      />
    </div>
  );
};
export default MovieFilter;
