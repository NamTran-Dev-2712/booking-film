import { Divider } from 'primereact/divider';
import ComingMovie from '../../public/home/coming-movie';
import CardShowtime from './card.showtime';
import FilterShowtimes from './filter.showtime';
import { useCallback, useState } from 'react';
import { isArray } from 'lodash';
import { useMovieShowtimeQuery } from '../../../../hooks/use-movie.query';
import type { GetMovieShowtimeRequest } from '../../../../services/movie/dto/get-movie.request';
import CardShowtimeSkeleton from '../../../skeletons/showtime/card-showtime.skeleton';
import { useTranslation } from 'react-i18next';

export default function ListShowtimes() {
  const { t } = useTranslation('showtime');

  const [isShowFull, setIsShowFull] = useState(false);
  const [filter, setFilter] = useState<GetMovieShowtimeRequest>({
    limit: 3,
    page: 1,
    cinema_id: undefined,
    movie_slug: undefined,
    date: undefined,
  });
  const { data: movies, isLoading } = useMovieShowtimeQuery(filter);

  const handleFilterChange = useCallback(
    (date: Date | null, movieSlug: string | null, cinemaId: number | null) => {
      setFilter(prev => ({
        ...prev,
        date: date ?? undefined,
        movie_slug: movieSlug ?? undefined,
        cinema_id: cinemaId ?? undefined,
      }));
    },
    []
  );

  return (
    <div className="w-full flex flex-col gap-5 py-6">
      <FilterShowtimes onFilterChange={handleFilterChange} />
      <Divider />

      {isLoading ? (
        <>
          <CardShowtimeSkeleton />
          <CardShowtimeSkeleton />
          <CardShowtimeSkeleton />
        </>
      ) : !isArray(movies?.movies) || movies.movies.length === 0 ? (
        <div className="w-full flex items-center justify-center py-5">
          <div className="flex items-center gap-3 px-6 py-4 text-yellow-300">
            <i className="pi pi-desktop text-3xl"></i>
            <span className="text-3xl font-title">
              {t('empty.noShowtime', 'Chưa có xuất chiếu')}
            </span>
          </div>
        </div>
      ) : (
        movies.movies.map((movie, idx) => (
          <CardShowtime cinemas={movie.cinemas} movie={movie.movie} key={idx} />
        ))
      )}

      {isArray(movies?.movies) && movies.total > 3 && (
        <div className="w-full flex justify-center my-5">
          <button
            className="text-lg md:text-2xl px-12 py-2 cursor-pointer border border-yellow-400 text-yellow-400 font-title tracking-wide rounded-md hover:bg-yellow-400 hover:text-[#3f3f97] transition-all duration-300"
            onClick={() => {
              if (isShowFull) {
                setIsShowFull(false);
                setFilter(prev => ({ ...prev, limit: 3 }));
              } else {
                setIsShowFull(true);
                setFilter(prev => ({ ...prev, limit: 999 }));
              }
            }}
          >
            {isShowFull ? t('list.collapse', 'Thu gọn') : t('list.seeAll', 'Xem tất cả lịch chiếu')}
          </button>
        </div>
      )}

      <ComingMovie />
    </div>
  );
}
