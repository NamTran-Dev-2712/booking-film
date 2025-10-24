import { useParams } from 'react-router-dom';
import MovieCardTheater from './movie-card.theater';
import { useCinemaShowtimeQuery } from '../../../../hooks/use-cinema.query';
import { MovieStatus } from '../../../../common/constants/movie.constant';
import type { CinemaResponse } from '../../../../services/cinema/dto/get-cinema.response';
import { useTranslation } from 'react-i18next';

const ComingSoon = ({ cinema }: { cinema: CinemaResponse }) => {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useTranslation('cinema'); // use the "cinema" namespace

  const { data, isLoading, isError, error } = useCinemaShowtimeQuery(slug as string, {
    status: MovieStatus.COMING,
  });

  const list = data?.movies ?? [];

  return (
    <div className="w-full text-white md:py-10">
      {/* Header */}
      <h1 className="text-xl md:text-2xl lg:text-4xl font-title my-10 uppercase text-center">
        {t('sections.comingSoonTitle')}
      </h1>

      {/* Loading */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5" aria-busy="true">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-40 rounded-md bg-white/10 animate-pulse" />
          ))}
        </div>
      )}

      {/* Error */}
      {isError && (
        <p className="text-center text-red-300">
          {t('comingSoon.error', {
            reason: (error as Error)?.message ?? '',
          })}
        </p>
      )}

      {/* Empty */}
      {!isLoading && !isError && list.length === 0 && (
        <p className="text-center text-yellow-300">{t('comingSoon.empty')}</p>
      )}

      {/* Data */}
      {!isLoading && !isError && list.length > 0 && (
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-5">
          {list.map((item, index) => (
            <MovieCardTheater key={index} movieShowtime={item} cinemas={cinema} />
          ))}
        </div>
      )}
    </div>
  );
};

export default ComingSoon;
