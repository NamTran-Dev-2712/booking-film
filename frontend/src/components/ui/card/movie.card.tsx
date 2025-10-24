import { NavLink, useNavigate } from 'react-router-dom';
import type { MovieResponse } from '../../../services/movie/dto/get-movie.response';
import dayjs from 'dayjs';
import {
  MovieStatus,
  MovieType,
  MovieTypeShow,
  SubType,
} from '../../../common/constants/movie.constant';
import { isArray } from 'lodash';
import { useTranslation } from 'react-i18next';
import { formatSubType } from '../../../common/helpers/movie.helper';

type CardMovieProps = MovieResponse & {
  onOpenTrailer?: (url: string) => void;
};

export const CardMovie = (movie: CardMovieProps) => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation('home');
  const isVn = i18n.language === 'vi';

  const navigateMovie = () => {
    if (movie.status === MovieStatus.INACTIVE) {
      navigate(`/movie/${movie.slug_vi}`);
    } else {
      navigate(`/booking/${movie.slug_vi}`);
    }
  };

  return (
    <div
      key={movie.id}
      className="snap-start flex-shrink-0 bg-transparent rounded-md overflow-hidden cursor-pointer hover:text-amber-300"
    >
      {/* Poster */}
      <div className="relative group w-full aspect-[2/3]" onClick={navigateMovie}>
        <img
          src={movie.thumbnail}
          alt={isVn ? movie.title_vi : movie.description_en}
          className="absolute top-0 left-0 w-full h-full object-cover rounded-md"
        />
        {/* Overlay */}
        <div className="hidden md:flex absolute w-full inset-0 bg-gradient-to-t from-black/80 to-black/70 p-4  flex-col justify-around opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <h3 className="text-white text-base font-semibold uppercase">
            {isVn ? movie.title_vi : movie.title_en}
          </h3>

          {/* Extra info */}
          <ul className="text-white text-sm mb-4 space-y-1">
            {isArray(movie.categories) && (
              <li className="flex items-center gap-2">
                <i className="pi pi-tag text-yellow-400" />
                <span>
                  {isVn ? movie.categories[0].category.nameVi : movie.categories[0].category.nameEn}
                </span>
              </li>
            )}

            <li className="flex items-center gap-2">
              <i className="pi pi-clock text-yellow-400" />
              <span>
                {movie.duration} {t('units.minute', { defaultValue: 'phút' })}
              </span>
            </li>
            <li className="flex items-center gap-2">
              <i className="pi pi-globe text-yellow-400" />
              <span>{movie.country}</span>
            </li>
            <li className="flex items-center gap-2">
              <i className="pi pi-align-justify text-yellow-400" />
              <span>{formatSubType(isVn, movie.sub_type ?? SubType.VIETSUB)}</span>
            </li>
          </ul>
        </div>
        <div className="absolute top-2 left-2 flex items-center space-x-1 z-10">
          <span className="bg-yellow-400 text-black text-xs font-bold px-2 py-1 rounded">
            {movie.movie_type === MovieType.THREE_D_MOVIE
              ? MovieTypeShow.THREE_D_MOVIE
              : MovieTypeShow.TWO_D_MOVIE}
          </span>
          <span className="bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">
            {movie.age_condition ? `${movie.age_condition}+` : '0+'}
          </span>
        </div>
      </div>

      {/* Title & date */}
      <div className="py-4 text-center md:px-2" onClick={navigateMovie}>
        <h3 className="text-sm md:text-md lg:text-lg uppercase font-semibold text-white line-clamp-2 min-h-[40px] md:min-h-[3.5rem] hover:text-yellow-400">
          {isVn ? movie.title_vi : movie.title_en}
        </h3>
        <p className="text-xs md:text-sm mt-1 text-white">
          {movie.premiere_date
            ? t('movieCard.release', {
                date: dayjs(movie.premiere_date).format('DD/MM/YYYY'),
              })
            : t('messages.loading', { defaultValue: 'Đang tải dữ liệu…' })}
        </p>
      </div>

      {/* Buttons */}
      {movie.status === MovieStatus.INACTIVE ? (
        <div className="px-2 py-2 text-center text-xs md:text-sm lg:text-lg text-white font-title bg-[#663399] rounded">
          {t('movieCard.stopped', { defaultValue: 'Đã ngừng chiếu' })}
        </div>
      ) : (
        <div className="flex gap-2 flex-col-reverse md:flex-row justify-between pb-4">
          {movie.trailer_link ? (
            <button
              type="button"
              className="flex w-full md:w-1/2 h-8 md:h-11 border md:border-0 border-surface-700 rounded justify-center md:justify-start items-center gap-2 text-xs lg:text-sm text-white py-2 px-3 cursor-pointer"
              onClick={e => {
                e.stopPropagation();
                movie.onOpenTrailer?.(movie.trailer_link!);
              }}
            >
              <i className="pi pi-play-circle text-xs md:text-lg" />
              <span className="underline text-xs lg:text-base leading-none whitespace-nowrap">
                {t('movieCard.watchTrailer')}
              </span>
            </button>
          ) : (
            <div
              className="inline-flex  w-full  md:w-1/2 h-8 md:h-11 items-center gap-2 text-xs lg:text-base px-4 py-2 rounded
         border border-dashed border-surface-700/70 text-white/70 bg-black/10 cursor-not-allowed"
              title={t('movieCard.noTrailer', { defaultValue: 'Chưa có trailer' })}
            >
              <i className="pi pi-play-circle text-xs md:text-lg" />
              <span className="underline leading-none whitespace-nowrap">
                {t('movieCard.watchTrailer')}
              </span>
            </div>
          )}

          <NavLink
            to={`/booking/${movie.slug_vi}`}
            className=" w-full  md:w-1/2 h-8 md:h-11 flex justify-center items-center bg-yellow-300 text-black font-title text-xs lg:text-base text-center py-2 px-3 rounded hover:bg-yellow-400 transition"
          >
            <span className="leading-none whitespace-nowrap">{t('movieCard.book')}</span>
          </NavLink>
        </div>
      )}
    </div>
  );
};
