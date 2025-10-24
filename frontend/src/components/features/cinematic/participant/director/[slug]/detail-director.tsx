import { useEffect, useState, type FC } from 'react';
import { Card } from 'primereact/card';
import { Divider } from 'primereact/divider';
import { BreadCrumb } from 'primereact/breadcrumb';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import { isArray } from 'lodash';

import { participantService } from '../../../../../../services/participant/participant.service';
import { useToast } from '../../../../../../hooks/use-toast';
import type { GetDetailParticipantResponse } from '../../../../../../services/participant/dto/get-participant.response';
import { movieService } from '../../../../../../services/movie/movie.service';
import type { MovieResponse } from '../../../../../../services/movie/dto/get-movie.response';
import { MovieStatus } from '../../../../../../common/constants/movie.constant';

import { FilmItem } from '../../movie-participant';
import { HotMovieCard } from '../../hot-movie.card';
import { ProfileSkeleton } from '../../../../../skeletons/participant/profile.skeleton';
import { FilmItemSkeleton } from '../../../../../skeletons/participant/film-item.skeleton';
import { HotMovieSkeleton } from '../../../../../skeletons/participant/hot-movie.skeleton';

const Stat: FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex items-center gap-3">
    <div>
      <p className="text-xs text-slate-300/80">{label}</p>
      <p className="text-sm font-medium text-slate-100">{value}</p>
    </div>
  </div>
);

const DirectorComponent = () => {
  const { t } = useTranslation('participant');
  const { slug } = useParams();
  const toastRef = useToast();
  const navigate = useNavigate();

  const [loadingDirector, setLoadingDirector] = useState(false);
  const [loadingMovies, setLoadingMovies] = useState(false);
  const [loadingHot, setLoadingHot] = useState(false);

  const [director, setDirector] = useState<GetDetailParticipantResponse | null>(null);
  const [movie, setMovie] = useState<MovieResponse[] | null>([]);
  const [hotMovie, setHotMovie] = useState<MovieResponse[] | null>([]);

  const items = [
    { label: t('detail.breadcrumbDirector'), url: '/cinematic/director' },
    { label: director?.name },
  ];
  const home = { label: t('detail.breadcrumbHome'), url: '/' };

  useEffect(() => {
    fetchDirector();
    fetchMovieDirector();
    fetchMovieHot();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  // fetch director
  const fetchDirector = async () => {
    if (!slug) return;
    setLoadingDirector(true);
    const res = await participantService.getParticipantBySlug(slug);
    if (!res.success) {
      console.error(res.message);
      toastRef.current?.show({ severity: 'error', summary: 'Error', detail: res.message });
      navigate('/cinematic/director');
    }
    setDirector(res.data ?? null);
    setLoadingDirector(false);
  };

  // fetch movie by director
  const fetchMovieDirector = async () => {
    if (!slug) return;
    setLoadingMovies(true);
    const res = await movieService.getMoviesByParticipant(slug);
    if (!res.success) {
      console.error(res.message);
      toastRef.current?.show({ severity: 'error', summary: 'Error', detail: res.message });
      navigate('/cinematic/director');
    }
    setMovie(res.data?.movies ?? null);
    setLoadingMovies(false);
  };

  // fetch hot movie showing
  const fetchMovieHot = async () => {
    setLoadingHot(true);
    const res = await movieService.getMovies({ status: MovieStatus.SHOWING, page: 1, limit: 5 });
    if (!res.success) {
      console.error(res.message);
    }
    setHotMovie(res.data?.movies ?? null);
    setLoadingHot(false);
  };

  return (
    <div className="w-full text-slate-100">
      <div className="w-full mb-10">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Profile + Filmography */}
          <section className="lg:col-span-8 mt-5 md:mt-17">
            {loadingDirector ? (
              <ProfileSkeleton />
            ) : (
              <Card className="overflow-hidden border border-white/10 bg-transparent backdrop-blur-md shadow-2xl shadow-blue-900/30">
                <div className="flex flex-col-reverse md:grid md:grid-cols-5">
                  {/* image */}
                  <div className="col-span-2 relative max-h-[520px] overflow-hidden md:h-full rounded-2xl">
                    <img
                      src={director?.avatar}
                      alt={director?.name}
                      className="h-full w-full object-cover md:max-h-[520px]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-black/0 to-black/20" />
                  </div>

                  <div className="col-span-3 flex flex-col justify-between md:p-8">
                    <div className="space-y-3">
                      <BreadCrumb
                        model={items}
                        home={home}
                        className="bg-transparent [&_*]:!text-white !border-0 !px-0"
                      />
                      <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
                        <span className="bg-gradient-to-r from-sky-300 via-blue-200 to-cyan-300 bg-clip-text text-transparent drop-shadow">
                          {director?.name}
                        </span>
                      </h1>
                      <p className="text-sm leading-relaxed text-slate-300/90">
                        {director?.biography ? director.biography : t('detail.updating')}
                      </p>
                    </div>

                    <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                      <Stat
                        label={t('detail.birthday')}
                        value={
                          director?.birthday
                            ? dayjs(director.birthday, 'DD/MM/YYYY').format('YYYY-MM-DD')
                            : t('detail.birthdayUpdating')
                        }
                      />
                      <Stat
                        label={t('detail.height')}
                        value={
                          director?.height
                            ? `${director.height.toString()} cm`
                            : t('detail.heightUpdating')
                        }
                      />
                      <Stat
                        label={t('detail.country')}
                        value={director?.country ? director.country : t('detail.countryUpdating')}
                      />
                      <Stat
                        label={t('detail.joinedMovies')}
                        value={t('detail.joinedMoviesCount', {
                          count: isArray(movie) ? movie.length : 0,
                        })}
                      />
                    </div>

                    <Divider className="my-4" />
                  </div>
                </div>
              </Card>
            )}

            <div className="mt-8">
              <h2 className="mb-4 text-xl font-bold">{t('detail.filmListTitle')}</h2>

              {loadingMovies ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <FilmItemSkeleton key={i} />
                  ))}
                </div>
              ) : isArray(movie) && movie.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {movie.map(f => (
                    <div
                      key={f.id}
                      className="transition-transform duration-300 ease-out hover:-translate-y-1"
                    >
                      <FilmItem film={f} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-400 italic">{t('detail.updating')}</p>
              )}
            </div>
          </section>

          {/* Right: Hot movies */}
          <aside className="lg:col-span-4 mt-5">
            <div className="sticky top-6 space-y-4">
              <h4 className="text-xl font-extrabold tracking-tight md:text-2xl">
                <span className="bg-gradient-to-r from-sky-300 via-blue-200 to-cyan-300 bg-clip-text text-transparent drop-shadow">
                  {t('detail.hotShowing')}
                </span>
              </h4>

              {loadingHot
                ? Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="rounded-2xl p-0">
                      <HotMovieSkeleton />
                    </div>
                  ))
                : isArray(hotMovie) &&
                  hotMovie.map((m, i) => (
                    <div
                      key={i}
                      className="rounded-2xl p-0 transition duration-300 hover:scale-[1.01]"
                    >
                      <HotMovieCard movie={m} />
                    </div>
                  ))}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default DirectorComponent;
