import SearchCinema from './cinema.search';
import SearchMovie from './movie.search';
import { useSearchQuery } from '../../../../hooks/use-search.query';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next'; // Import i18n

export default function SearchPageComponent() {
  const { t } = useTranslation('search');
  const [searchParams] = useSearchParams();
  const keyword = (searchParams.get('keyword') ?? '').trim();

  const { data: search, isLoading, isError, error } = useSearchQuery({ search: keyword });

  const hasMovies = (search?.movies?.length ?? 0) > 0;
  const hasCinemas = (search?.cinemas?.length ?? 0) > 0;

  // 1) Keyword rỗng
  if (!keyword) {
    return (
      <div className="w-full flex flex-col items-center gap-3 py-10">
        <h2 className="text-xl md:text-2xl font-semibold text-slate-200">
          {/* Dịch: Nhập từ khóa để bắt đầu tìm kiếm */}
          {t('empty_keyword.title')}
        </h2>
        <p className="text-slate-400 text-sm">
          {/* Dịch: Ví dụ: */}
          {t('empty_keyword.example_prefix')}{' '}
          <span className="text-amber-300">
            {/* Dịch: “Batman”, “CGV Vincom” */}
            {t('empty_keyword.movie_example')}, {t('empty_keyword.cinema_example')}
          </span>
        </p>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-8">
      {/* Lỗi */}
      {!isLoading && isError && (
        <div className="text-center text-rose-300 py-8">
          {/* Dịch: Đã có lỗi xảy ra. Vui lòng thử lại. */}
          {error?.message || t('error.generic_message')}
        </div>
      )}

      {isLoading && (
        <>
          <SearchMovie isLoading movies={[]} />
          <SearchCinema isLoading cinemas={[]} />
        </>
      )}

      {!isLoading && hasMovies && <SearchMovie isLoading={false} movies={search!.movies} />}

      {!isLoading && hasCinemas && <SearchCinema isLoading={false} cinemas={search!.cinemas} />}

      {!isLoading && !hasMovies && !hasCinemas && (
        <div className="w-full max-w-xl mx-auto text-center py-14">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-slate-700/40 mb-4">
            <i className="pi pi-search text-xl text-slate-300" />
          </div>
          <h3 className="text-lg md:text-xl font-semibold text-slate-200">
            {/* Dịch: Không tìm thấy kết quả cho “{keyword}” */}
            {t('no_result.title', { keyword: keyword })}
          </h3>
          <p className="text-slate-400 text-sm mt-2">
            {/* Dịch: Thử từ khóa khác, viết có dấu, hoặc rút gọn bớt ký tự. */}
            {t('no_result.message')}
          </p>
        </div>
      )}
    </div>
  );
}
