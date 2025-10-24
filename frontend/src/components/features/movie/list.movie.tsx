import { useEffect, useMemo, useState } from 'react';
import { Sidebar } from 'primereact/sidebar';
import { Button } from 'primereact/button';
import { DropdownSelector, type Option } from '../../ui/dropdown/dropdown.menu';
import { CardMovie } from '../../ui/card/movie.card';
import CustomPaginator from '../../ui/custom.paginator';
// import { useNavigate } from 'react-router-dom';
import { useMovieQuery } from '../../../hooks/use-movie.query';
import type { GetMovieRequest } from '../../../services/movie/dto/get-movie.request';
import { DEFAULT_PAGE } from '../../../common/constants/filter.constants';
import { MovieOrderBy, MovieStatus } from '../../../common/constants/movie.constant';
import type { CategoryResponse } from '../../../services/category/dto/get-category.response';
import type { CountryResponse } from '../../../services/movie/dto/get-movie.response';
import { movieService } from '../../../services/movie/movie.service';
import { categoryService } from '../../../services/category/category.service';
import { MovieCardSkeleton } from '../../skeletons/movie/movie-card.skeleton';
import TrailerModal from '../../ui/card/youtube-trailer';
import { useTranslation } from 'react-i18next';

export const MoviePageComponent = () => {
  const { t } = useTranslation('movie');

  // dropdown data
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [countries, setCountries] = useState<CountryResponse[]>([]);
  const [years, setYears] = useState<{ year: number }[]>([]);
  const [openTrailer, setOpenTrailer] = useState(false);
  const [trailerUrl, setTrailerUrl] = useState<string | null>(null);

  // UI
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [first, setFirst] = useState(0);

  // filter
  const [filter, setFilter] = useState<GetMovieRequest>({
    page: DEFAULT_PAGE,
    limit: 8,
    year: undefined,
    category_id: undefined,
    country_code: undefined,
    status: undefined,
    order_by: MovieOrderBy.LATEST,
  });

  // const navigate = useNavigate();
  const { data: movies, isLoading } = useMovieQuery(filter);

  // fetch value for dropdown filter
  useEffect(() => {
    (async () => {
      const res = await movieService.getFilterInfo();
      const cats = await categoryService.getCategory({ limit: 100, page: 1 });
      if (res.success) {
        setCountries(res.data?.countries ?? []);
        setYears(res.data?.years ?? []);
        setCategories(cats.data?.categories ?? []);
      } else {
        console.log(res.message);
      }
    })();
  }, []);

  // ======= Options (label/value) =======
  const countryOptions: Option<string>[] = useMemo(
    () => [
      { label: t('filters.labels.country'), value: '' },
      ...countries.map(c => ({ label: c.country, value: c.country_code })),
    ],
    [countries, t]
  );

  const statusOptions: Option<string>[] = [
    { label: t('filters.labels.status'), value: '' },
    { label: t('filters.statusOptions.showing'), value: MovieStatus.SHOWING },
    { label: t('filters.statusOptions.coming'), value: MovieStatus.COMING },
    { label: t('filters.statusOptions.inactive'), value: MovieStatus.INACTIVE },
  ];

  const orderOptions: Option<string>[] = [
    { label: t('filters.labels.sort'), value: '' },
    { label: t('filters.sortOptions.newest'), value: MovieOrderBy.LATEST },
    { label: t('filters.sortOptions.popular'), value: MovieOrderBy.VOTE_DESC },
  ];

  const yearOptions: Option<string>[] = useMemo(
    () => [
      { label: t('filters.labels.year'), value: '' },
      ...years.map(y => ({ label: String(y.year), value: String(y.year) })),
    ],
    [years, t]
  );

  const categoryOptions: Option<string>[] = useMemo(
    () => [
      { label: t('filters.labels.category'), value: '' },
      ...categories.map(c => ({ label: c.name_vi, value: String(c.id) })),
    ],
    [categories, t]
  );

  // ======= helpers =======
  const getYearFromFilter = (): string => {
    if (filter.start_date && filter.end_date) {
      const s = new Date(filter.start_date).getFullYear();
      const e = new Date(filter.end_date).getFullYear();
      if (s === e) return String(s);
    }
    return '';
  };

  const onCountryChange = (val: string) => {
    setFilter(prev => ({ ...prev, page: DEFAULT_PAGE, country_code: val || undefined }));
    setFirst(0);
  };

  const onStatusChange = (val: string) => {
    setFilter(prev => ({
      ...prev,
      page: DEFAULT_PAGE,
      status: (val || undefined) as MovieStatus | undefined,
    }));
    setFirst(0);
  };

  const onOrderChange = (val: string) => {
    setFilter(prev => ({
      ...prev,
      page: DEFAULT_PAGE,
      order_by: (val as MovieOrderBy) || MovieOrderBy.LATEST,
    }));
    setFirst(0);
  };

  const onYearChange = (val: string) => {
    if (!val) {
      setFilter(prev => ({
        ...prev,
        page: DEFAULT_PAGE,
        year: undefined,
      }));
      return;
    }

    const y = Number(val);
    if (!Number.isNaN(y)) {
      setFilter(prev => ({
        ...prev,
        page: DEFAULT_PAGE,
        year: y,
        start_date: undefined,
        end_date: undefined,
      }));
      setFirst(0);
    }
  };

  const onCategoryChange = (val: string) => {
    setFilter(prev => ({
      ...prev,
      page: DEFAULT_PAGE,
      category_id: val ? Number(val) : undefined,
    }));
    setFirst(0);
  };

  const onPageChange = (event: { first: number; rows: number }) => {
    const newPage = Math.floor(event.first / event.rows) + 1;
    setFirst(event.first);
    if (newPage !== filter.page || event.rows !== filter.limit) {
      setFilter(prev => ({ ...prev, page: newPage, limit: event.rows }));
    }
  };

  const clearFilter = () => {
    setFilter({
      page: DEFAULT_PAGE,
      limit: 8,
      start_date: undefined,
      end_date: undefined,
      category_id: undefined,
      country_code: undefined,
      status: undefined,
      order_by: MovieOrderBy.LATEST,
    });
    setFirst(0);
  };

  // ======= UI =======
  const renderFilters = () => (
    <div className="flex flex-col md:flex-row gap-3 w-full">
      <DropdownSelector
        label={t('filters.labels.category')}
        value={filter.category_id ? String(filter.category_id) : ''}
        options={categoryOptions}
        open={openMenu === 'genre'}
        onToggle={() => setOpenMenu(openMenu === 'genre' ? null : 'genre')}
        onChange={onCategoryChange}
      />

      <DropdownSelector
        label={t('filters.labels.country')}
        value={filter.country_code ?? ''}
        options={countryOptions}
        open={openMenu === 'country'}
        onToggle={() => setOpenMenu(openMenu === 'country' ? null : 'country')}
        onChange={onCountryChange}
      />

      <DropdownSelector
        label={t('filters.labels.year')}
        value={getYearFromFilter()}
        options={yearOptions}
        open={openMenu === 'year'}
        onToggle={() => setOpenMenu(openMenu === 'year' ? null : 'year')}
        onChange={onYearChange}
      />

      <DropdownSelector
        label={t('filters.labels.status')}
        value={filter.status ?? ''}
        options={statusOptions}
        open={openMenu === 'status'}
        onToggle={() => setOpenMenu(openMenu === 'status' ? null : 'status')}
        onChange={onStatusChange}
      />

      <DropdownSelector
        label={t('filters.labels.sort')}
        value={filter.order_by ?? MovieOrderBy.LATEST}
        options={orderOptions}
        open={openMenu === 'view'}
        onToggle={() => setOpenMenu(openMenu === 'view' ? null : 'view')}
        onChange={onOrderChange}
      />
    </div>
  );

  return (
    <div className="w-full mb-10">
      {/* Filter Section */}
      <div className="w-full rounded flex flex-row items-center justify-between mb-5">
        {/* Mobile (Drawer) */}
        <div className="flex md:hidden w-full">
          <Button
            icon="pi pi-filter"
            label={t('filters.actions.apply', { defaultValue: 'Phân loại / Bộ lọc' })}
            className="p-button-outlined w-full"
            onClick={() => setDrawerVisible(true)}
          />
          <Sidebar
            visible={drawerVisible}
            position="left"
            onHide={() => setDrawerVisible(false)}
            className="w-72 p-0 bg-slate-900 text-white"
          >
            <h3 className="mb-4 font-title text-2xl">
              {t('filters.actions.apply', { defaultValue: 'Bộ lọc' })}
            </h3>
            {renderFilters()}
            <Button
              label={t('filters.actions.apply')}
              outlined
              className="mt-4 w-full hover:bg-blue-500 hover:text-white"
              onClick={() => setDrawerVisible(false)}
            />
            <Button
              label={t('filters.actions.clear')}
              outlined
              className="mt-4 w-full border-2 border-white hover:bg-red-500 text-white"
              onClick={clearFilter}
            />
          </Sidebar>
        </div>

        {/* Desktop */}
        <div className="hidden md:flex w-full">{renderFilters()}</div>
      </div>

      {/* Movie List */}
      <div className="w-full">
        {isLoading ? (
          // SKELETON GRID
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-5">
            {Array.from({ length: filter.limit || 8 }).map((_, i) => (
              <MovieCardSkeleton key={i} />
            ))}
          </div>
        ) : movies?.movies && movies.movies.length > 0 ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-5">
              {movies.movies.map(m => (
                <CardMovie
                  key={m.id}
                  {...m}
                  onOpenTrailer={(url: string) => {
                    setTrailerUrl(url);
                    setOpenTrailer(true);
                  }}
                />
              ))}
            </div>{' '}
            {/* modal show trailler */}
            <TrailerModal
              open={openTrailer}
              onClose={() => setOpenTrailer(false)}
              video={trailerUrl ?? ''}
              autoplay={1}
            />
            {/* Pagination */}
            {movies.total > 0 && (
              <CustomPaginator
                first={first}
                rows={filter.limit || 10}
                totalRecords={movies.total}
                onPageChange={onPageChange}
              />
            )}
          </>
        ) : (
          // EMPTY STATE
          <div className="mb-5">
            <div className="w-full py-16 flex flex-col items-center justify-center text-center bg-white/5 rounded-lg border border-white/10">
              <i className="pi pi-video-off text-4xl mb-3 text-white/60" />
              <p className="text-white/80 text-lg font-semibold">{t('results.empty')}</p>
              <p className="text-white/60 text-sm mt-1">
                {t('filters.actions.apply', {
                  defaultValue: 'Thử thay đổi bộ lọc hoặc xoá bộ lọc hiện tại.',
                })}
              </p>
              <button
                onClick={clearFilter}
                className="mt-4 px-4 py-2 rounded-md bg-[#663399] hover:bg-[#7318cd] text-white font-medium"
              >
                {t('filters.actions.clear')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
