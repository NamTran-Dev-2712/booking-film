import Slider from 'react-slick';
import { slickConfig } from '../../../../config/slick.config';
import { useTranslation } from 'react-i18next'; // Import i18n

import '/src/styles/slick-movie.css';
import { CardMovie } from '../../../ui/card/movie.card';
import { MovieCardSkeleton } from '../../../skeletons/movie/movie-card.skeleton';
import type { MovieResponse } from '../../../../services/movie/dto/get-movie.response';
import TrailerModal from '../../../ui/card/youtube-trailer';
import { useState } from 'react';

interface Props {
  movies: MovieResponse[];
  isLoading: boolean;
}

export default function SearchMovie({ isLoading, movies }: Props) {
  const { t } = useTranslation('search'); // Sử dụng namespace 'search'
  const [openTrailer, setOpenTrailer] = useState(false);
  const [trailerUrl, setTrailerUrl] = useState<string | null>(null);

  const hasMovies = Array.isArray(movies) && movies.length > 0;

  return (
    <section className="w-full bg-transparent py-10 px-0 mx-auto flex flex-col gap-6">
      <h2
        className="text-center font-title m-10
        text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-fuchsia-300 to-cyan-300
        text-3xl md:text-4xl lg:text-5xl drop-shadow-[0_2px_12px_rgba(255,255,255,.08)]
        uppercase tracking-tight leading-[1.2] pt-1 overflow-visible"
      >
        {/* Dịch: KẾT QUẢ TÌM KIẾM PHIM */}
        {t('movie_result_title')}
      </h2>

      {/* Slider: chỉ render khi đang loading (skeleton) hoặc có phim */}
      {(isLoading || hasMovies) && (
        <Slider {...slickConfig}>
          {isLoading
            ? Array.from({ length: 6 }).map((_, i) => <MovieCardSkeleton key={`sk-${i}`} />)
            : movies.map(movie => (
                <CardMovie
                  key={movie.id}
                  {...movie}
                  onOpenTrailer={(url: string) => {
                    setTrailerUrl(url);
                    setOpenTrailer(true);
                  }}
                />
              ))}
        </Slider>
      )}

      {/* modal show trailler */}
      <TrailerModal
        open={openTrailer}
        onClose={() => setOpenTrailer(false)}
        video={trailerUrl ?? ''}
        autoplay={1}
      />
    </section>
  );
}
