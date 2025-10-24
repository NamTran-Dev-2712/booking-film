import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from 'primereact/button';
import MovieFilter from './movie.filter';
import MovieTable from './movie.table';
import MoviePagination from './movie.pagination';
import { useMovieQuery } from '../../../../../hooks/use-movie.query';
import type { GetMovieRequest } from '../../../../../services/movie/dto/get-movie.request';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../../common/constants/filter.constants';
import useQueryUpdater from '../../../../../hooks/use-query-updater';
import type {
  MovieStatus,
  MovieType,
  SubType,
} from '../../../../../common/constants/movie.constant';

const MovieManagement = () => {
  const [first, setFirst] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();
  const updateQueryParam = useQueryUpdater();

  // init filter from URL
  const initialFilter = useMemo(() => {
    const params = new URLSearchParams(location.search);

    return {
      page: Number(params.get('page')) || DEFAULT_PAGE,
      limit: Number(params.get('limit')) || DEFAULT_LIMIT,
      age_condition: Number(params.get('age_condition')) || undefined,
      start_date: params.get('start_date')
        ? new Date(params.get('start_date') as string)
        : undefined,
      country_code: params.get('country_code') || undefined,
      end_date: params.get('end_date') ? new Date(params.get('end_date') as string) : undefined,
      status: (params.get('status') as MovieStatus) || undefined,
      movie_type: (params.get('movie_type') as MovieType) || undefined,
      sub_type: (params.get('sub_type') as SubType) || undefined,
      search: params.get('search') || '',
    };
  }, [location.search]);

  const [filter, setFilter] = useState<GetMovieRequest>(initialFilter);
  const [debouncedFilter, setDebouncedFilter] = useState(filter);

  // sync paginator when reload
  useEffect(() => {
    const calculatedFirst = (filter.page - 1) * filter.limit;
    if (first !== calculatedFirst) {
      setFirst(calculatedFirst);
    }
  }, [filter.page, filter.limit, first]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedFilter(filter);
    }, 500);

    return () => clearTimeout(handler);
  }, [filter]);

  const { data: movies, isLoading } = useMovieQuery(debouncedFilter);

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

  const showingText = useMemo(() => {
    const total = movies?.total ?? 0;
    const rows = filter.limit || DEFAULT_LIMIT;
    const start = total === 0 ? 0 : first + 1;
    const end = Math.min(first + rows, total);
    return `Showing ${start} - ${end} of ${total}`;
  }, [movies?.total, filter.limit, first]);

  return (
    <div className="flex flex-col gap-4 p-4 bg-white rounded-lg shadow-md">
      <MovieFilter filter={filter} setFilter={setFilter} />

      <div className="flex items-center justify-between gap-4">
        <span className="text-sm text-gray-500">{showingText}</span>
        <Button
          label="Create Movie"
          icon="pi pi-plus"
          className="py-1.5 bg-slate-950 hover:bg-slate-800 transition-colors"
          onClick={() => navigate('/admin/movies/create')}
        ></Button>
      </div>

      <div className="overflow-x-auto">
        <MovieTable
          loading={isLoading}
          rows={filter.limit || DEFAULT_LIMIT}
          movies={movies?.movies || []}
        />
      </div>

      <div className="flex justify-center mt-4">
        <MoviePagination
          first={first}
          rows={filter.limit || DEFAULT_LIMIT}
          totalRecords={movies?.total || 0}
          onPageChange={onPageChange}
        />
      </div>
    </div>
  );
};

export default MovieManagement;
