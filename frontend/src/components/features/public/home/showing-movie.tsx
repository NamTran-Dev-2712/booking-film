import Slider from 'react-slick';
import { slickConfig } from '../../../../config/slick.config';

import '/src/styles/slick-movie.css';
import { CardMovie } from '../../../ui/card/movie.card';
import { useMovieQuery } from '../../../../hooks/use-movie.query';
import { DEFAULT_PAGE } from '../../../../common/constants/filter.constants';
import { MovieStatus } from '../../../../common/constants/movie.constant';
import { MovieCardSkeleton } from '../../../skeletons/movie/movie-card.skeleton';
import { useState } from 'react';
import TrailerModal from '../../../ui/card/youtube-trailer';
import { useTranslation } from 'react-i18next';

export default function ShowingMovie() {
  const { t } = useTranslation('home');

  const [openTrailer, setOpenTrailer] = useState(false);
  const [trailerUrl, setTrailerUrl] = useState<string | null>(null);

  const { data: movies, isLoading } = useMovieQuery({
    limit: 8,
    page: DEFAULT_PAGE,
    status: MovieStatus.SHOWING,
  });

  return (
    <section className="w-full bg-transparent py-5 md:py-10 px-0 mx-auto flex flex-col gap-6">
      <h2
        className="text-center font-title  m-10
          text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-fuchsia-300 to-cyan-300
          text-3xl md:text-4xl lg:text-5xl drop-shadow-[0_2px_12px_rgba(255,255,255,.08)] uppercase tracking-tight leading-[1.2] pt-1 overflow-visible "
      >
        {t('nowShowing.title')}
      </h2>

      <Slider {...slickConfig}>
        {isLoading && Array.from({ length: 4 }).map((_, i) => <MovieCardSkeleton key={i} />)}
        {movies?.movies.map(movie => (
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

      {/* modal show trailer */}
      <TrailerModal
        open={openTrailer}
        onClose={() => setOpenTrailer(false)}
        video={trailerUrl ?? ''}
        autoplay={1}
      />
    </section>
  );
}
