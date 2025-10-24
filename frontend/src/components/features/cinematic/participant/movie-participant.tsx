import { Card } from 'primereact/card';
import type { MovieResponse } from '../../../../services/movie/dto/get-movie.response';
import { Tag } from 'primereact/tag';
import { useNavigate } from 'react-router-dom';
import { MovieStatus } from '../../../../common/constants/movie.constant';
import { useTranslation } from 'react-i18next';

export const FilmItem = ({ film }: { film: MovieResponse }) => {
  const navigate = useNavigate();
  const { t } = useTranslation('participant');

  const route =
    film.status === MovieStatus.INACTIVE ? `/movie/${film.slug_vi}` : `/booking/${film.slug_vi}`;

  const getStatusText = (status: MovieStatus) => {
    switch (status) {
      case MovieStatus.INACTIVE:
        return t('detail.status.inactive');
      case MovieStatus.SHOWING:
      case MovieStatus.COMING:
        return t('detail.status.active');
      default:
        return t('detail.status.updating');
    }
  };

  return (
    <Card
      onClick={() => navigate(route)}
      className="overflow-hidden cursor-pointer border border-white/10 bg-transparent shadow-xl shadow-blue-900/30 backdrop-blur transition-transform duration-300 hover:-translate-y-1"
    >
      <div className="grid grid-cols-5">
        <img
          src={film.thumbnail}
          alt={film.title_vi}
          className="col-span-2 h-full w-full object-cover"
        />
        <div className="col-span-3 p-4">
          <h3 className="line-clamp-2 font-semibold leading-6 text-slate-100">{film.title_vi}</h3>

          {/* trạng thái phim (i18n) */}
          <p className="mt-1 text-sm text-slate-300/90">{getStatusText(film.status)}</p>

          <div className="mt-3">
            <Tag value={t('detail.status.updating')} />
          </div>
        </div>
      </div>
    </Card>
  );
};
