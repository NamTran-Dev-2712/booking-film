import React, { useEffect, useMemo, useState } from 'react';
import { isArray } from 'lodash';
import { MovieType, MovieTypeShow, SubType } from '../../../../common/constants/movie.constant';
import TrailerModal from '../../../ui/card/youtube-trailer';
import { movieService } from '../../../../services/movie/movie.service';
import { NavLink, useParams } from 'react-router-dom';
import type {
  GetMovieDetailResponse,
  ParticipantMovie,
} from '../../../../services/movie/dto/get-movie.response';
import dayjs from 'dayjs';
import { ParticipantType } from '../../../../common/constants/participant.constant';
import {
  formatCategories,
  formatNameParticipantByType,
  formatSubType,
} from '../../../../common/helpers/movie.helper';
import { useTranslation } from 'react-i18next';

const PersonCard: React.FC<{ person: ParticipantMovie; roleLabel?: string }> = ({
  person,
  roleLabel,
}) => {
  const img = person?.avatar || 'https://dummyimage.com/300x400/1f2937/ffffff&text=No+Image';
  const name = person?.name ?? '—';
  const route = roleLabel?.toLocaleLowerCase();
  return (
    <div className="group flex flex-col items-center text-center">
      <NavLink to={`/cinematic/${route}/${person.slug}`} className="cursor-pointer">
        <div className="w-28 h-36 md:w-32 md:h-44 lg:w-36 lg:h-52 rounded-xl overflow-hidden bg-white/5 ring-1 ring-slate-700/50 group-hover:ring-amber-300/50 transition">
          <img
            src={img}
            alt={name}
            className="w-full h-full object-cover"
            loading="lazy"
            draggable={false}
          />
        </div>
        <div className="mt-2">
          <div className="text-xs md:text-sm font-semibold text-slate-100 line-clamp-2">{name}</div>
          {roleLabel && <div className="text-[10px] md:text-xs text-slate-400">{roleLabel}</div>}
        </div>
      </NavLink>
    </div>
  );
};

// ===================== Component ===================== //
export default function MovieDetail() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation('movie');
  const isVn = i18n.language === 'vi';

  const [open, setOpen] = useState(false);
  const [movie, setMovie] = useState<GetMovieDetailResponse>();

  useEffect(() => {
    if (!slug) return;
    let canceled = false;
    (async () => {
      const res = await movieService.getMovieBySlug(slug);
      if (!canceled && res.success) {
        setMovie(res.data);
      } else if (!canceled) {
        console.log(res.message);
      }
    })();
    return () => {
      canceled = true;
    };
  }, [slug]);

  // Tách danh sách đạo diễn / diễn viên từ participants
  const list: ParticipantMovie[] = useMemo(
    () => (movie?.participants ?? []).map(p => p.participant),
    [movie?.participants]
  );

  // Tách đạo diễn / diễn viên
  const { directors, actors } = useMemo(() => {
    return {
      directors: list.filter(p => p.type === ParticipantType.DIRECTOR),
      actors: list.filter(p => p.type === ParticipantType.ACTOR),
    };
  }, [list]);

  const DescriptionBlocks = () => (
    <>
      {/* MÔ TẢ */}
      <div className="mt-8">
        <h3 className="text-lg md:text-xl lg:text-2xl font-title uppercase tracking-wide mb-3">
          {t('detail.descriptionTitle', { defaultValue: 'MÔ TẢ' })}
        </h3>
        <div className="space-y-1 text-xs md:text-sm lg:text-base">
          <p>
            <span className="font-semibold">
              {t('detail.director', { defaultValue: 'Đạo diễn' })}:
            </span>{' '}
            {formatNameParticipantByType(movie?.participants, ParticipantType.DIRECTOR) ||
              t('detail.updating', { defaultValue: 'Đang cập nhật' })}
          </p>
          <p>
            <span className="font-semibold">
              {t('detail.actor', { defaultValue: 'Diễn viên' })}:
            </span>{' '}
            {formatNameParticipantByType(movie?.participants, ParticipantType.ACTOR) ||
              t('detail.updating', { defaultValue: 'Đang cập nhật' })}
          </p>
          <p>
            <span className="font-semibold">
              {t('detail.release', { defaultValue: 'Khởi chiếu' })}:
            </span>{' '}
            {movie?.premiere_date ? dayjs(movie.premiere_date).format('DD/MM/YYYY') : '—'}
          </p>
        </div>
      </div>

      {/* NỘI DUNG PHIM */}
      <div className="mt-3 md:mt-5 lg:mt-8">
        <h3 className="text-lg md:text-xl lg:text-2xl font-title uppercase tracking-wide mb-3">
          {t('detail.contentTitle', { defaultValue: 'Nội dung phim' })}
        </h3>
        <div className="space-y-1 text-xs md:text-sm lg:text-base">
          <p className="font-semibold line-clamp-3 md:line-clamp-6 lg:line-clamp-none">
            {isVn ? movie?.description_vi : movie?.description_en}
          </p>
        </div>
      </div>
    </>
  );

  return (
    <div className="w-full flex flex-col justify-center gap-8 mb-12 mt-1 text-white">
      {/* ========== MOVIE HEADER (poster left, info right) ========== */}
      <div className="bg-transparent w-full">
        <div className="flex flex-row gap-3 md:gap-6 items-start w-full">
          {/* Poster */}
          <div className="w-3/7 flex-shrink-0 border border-gray-400 rounded-md">
            <div className="relative w-full aspect-[2/3] rounded-md overflow-hidden shadow">
              <img
                src={movie?.thumbnail}
                alt={`${isVn ? movie?.title_vi : (movie?.title_en ?? '')} Poster`}
                className="absolute inset-0 w-full h-full object-cover"
              />

              {/* Badge overlay */}
              <div className="absolute top-0 left-0 z-10 flex items-center">
                <span className="bg-yellow-400 text-black text-lg font-title p-3 ">
                  {movie?.movie_type === MovieType.TWO_D_MOVIE
                    ? MovieTypeShow.TWO_D_MOVIE
                    : MovieTypeShow.THREE_D_MOVIE}
                </span>
                <span className="bg-red-600 text-white text-lg font-title p-3 ">
                  {movie?.age_condition ? `T${movie.age_condition}` : 'P'}
                </span>
              </div>
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 w-full mt-2">
            <h1 className="text-lg md:text-3xl lg:text-4xl font-title tracking-wider uppercase lg:mt-4 mb-4">
              {isVn ? movie?.title_vi : movie?.title_en}
            </h1>

            {/* Extra info */}
            <ul className="text-white mb-4 space-y-4 text-xs md:text-base lg:text-xl">
              {isArray(movie?.categories) && (
                <li className="flex items-center gap-2 ">
                  <i className="pi pi-tag text-yellow-400 text-xs md:text-lg lg:text-xl" />
                  <span>
                    {formatCategories(isVn, movie?.categories) ||
                      t('detail.updating', { defaultValue: 'Đang cập nhật' })}
                  </span>
                </li>
              )}

              <li className="flex items-center gap-2 ">
                <i className="pi pi-clock text-yellow-400 text-xs md:text-base lg:text-xl" />
                <span>
                  {movie?.duration
                    ? `${movie.duration} ${t('units.minute', { defaultValue: 'phút' })}`
                    : '—'}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <i className="pi pi-globe text-yellow-400 text-xs md:text-base lg:text-xl" />
                <span>{movie?.country ?? '—'}</span>
              </li>
              <li className="flex items-center gap-2">
                <i className="pi pi-language text-yellow-400 text-xs md:text-base lg:text-xl" />
                <span>{formatSubType(isVn, movie?.sub_type ?? SubType.VIETSUB)}</span>
              </li>
              <li className="flex items-center gap-2">
                <i className="pi pi-users text-yellow-400 text-xs md:text-base lg:text-xl" />
                <span className="px-3 py-1 rounded bg-yellow-400 text-black ">
                  {movie?.age_condition
                    ? t('detail.ageRestricted', {
                        defaultValue:
                          'T{{age}}: Phim dành cho khán giả từ đủ {{age}} tuổi trở lên ({{age}}+)',
                        age: movie.age_condition,
                      })
                    : t('detail.ageAll', {
                        defaultValue: 'P: Phim phù hợp với mọi lứa tuổi (P)',
                      })}
                </span>
              </li>
            </ul>

            {/* Description block (PC) */}
            <div className="hidden md:block">
              <DescriptionBlocks />
            </div>

            {/* trailer */}
            <div className="w-full mt-4 ">
              {movie?.trailer_link ? (
                <>
                  <button
                    onClick={() => setOpen(!open)}
                    aria-expanded={open}
                    className="
                      flex items-center gap-2 text-xs md:text-sm lg:text-lg
                      px-4 py-2 rounded-xl
                      border border-surface-700/80 bg-black/20
                      hover:bg-black/30 hover:border-amber-300/60 hover:text-amber-300
                      transition focus:outline-none focus:ring-2 focus:ring-amber-300/40
                      shadow-sm cursor-pointer
                    "
                  >
                    <i className="pi pi-play-circle text-md md:text-xl" />
                    <span className="underline">
                      {open
                        ? t('detail.closeTrailer', { defaultValue: 'Đóng trailer' })
                        : t('detail.watchTrailer', { defaultValue: 'Xem trailer' })}
                    </span>
                  </button>

                  {/* modal show trailer */}
                  <TrailerModal
                    open={open}
                    onClose={() => setOpen(false)}
                    video={movie.trailer_link}
                    autoplay={1}
                  />
                </>
              ) : (
                <div
                  className="
                    hidden md:inline-flex items-center gap-2
                    text-sm lg:text-base
                    px-4 py-2 rounded-xl
                    border border-dashed border-surface-700/70
                    text-white/70 bg-black/10 cursor-not-allowed
                  "
                  title={t('detail.noTrailer', { defaultValue: 'Chưa có trailer' })}
                >
                  <i className="pi pi-play-circle" />
                  <span className="underline">
                    {t('detail.watchTrailer', { defaultValue: 'Xem Trailer' })}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Description mobile */}
        <div className="md:hidden mt-6">
          <DescriptionBlocks />
        </div>

        {/* CAST & CREW */}
        <div className="mt-4 md:mt-6">
          {/* Directors */}
          <h3 className="text-lg md:text-xl lg:text-2xl font-title uppercase tracking-wide mb-3">
            {t('detail.directors', { defaultValue: 'Đạo diễn' })}
          </h3>
          {directors.length === 0 ? (
            <div className="text-xs md:text-sm text-slate-400">
              {t('detail.updating', { defaultValue: 'Đang cập nhật' })}
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 md:gap-4">
              {directors.map((p, i) => (
                <PersonCard
                  key={p?.id ?? `${p?.name}-${i}`}
                  person={p}
                  roleLabel={t('detail.role.director', { defaultValue: 'Director' })}
                />
              ))}
            </div>
          )}

          {/* Actors */}
          <h3 className="mt-5 md:mt-6 text-lg md:text-xl lg:text-2xl font-title uppercase tracking-wide mb-3">
            {t('detail.actors', { defaultValue: 'Diễn viên' })}
          </h3>
          {actors.length === 0 ? (
            <div className="text-xs md:text-sm text-slate-400">
              {t('detail.updating', { defaultValue: 'Đang cập nhật' })}
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 md:gap-4">
              {actors.map((p, i) => (
                <PersonCard
                  key={p?.id ?? `${p?.name}-${i}`}
                  person={p}
                  roleLabel={t('detail.role.actor', { defaultValue: 'Actor' })}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
