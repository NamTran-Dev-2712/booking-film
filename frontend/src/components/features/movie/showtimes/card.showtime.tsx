import { Divider } from 'primereact/divider';
import type { MovieShowtime } from '../../../../services/movie/dto/get-movie-showtime.reponse';
import { ShowtimeButton } from '../../../ui/button/showtime.button';
import { capitalizeFirstLetter } from '../../../../common/helpers/convert-first-uppercase';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const CardShowtime = ({ movie, cinemas }: MovieShowtime) => {
  const { t } = useTranslation('showtime');
  const navigate = useNavigate();

  const onClickShowtime = (id: number) => {
    const cinema = cinemas.find(c => c.schedules.find(s => s.id === id));
    const schedule = cinema?.schedules.find(s => s.id === id);
    if (!schedule) return;
    navigate(`/booking/${movie.slugVi}`, { state: { cinema, schedule } });
  };

  return (
    <div className="w-full">
      <div className="w-full flex flex-row gap-5">
        {/* Movie info */}
        <div className="w-5/10 md:w-4/12 flex flex-col gap-4 text-white">
          {/* Poster */}
          <div className="w-full aspect-[6/7] shadow-lg">
            <img
              src={movie.thumbnail}
              alt={t('card.posterAlt', {
                title: movie.titleVi,
                defaultValue: `Poster ${movie.titleVi}`,
              })}
              className="w-full h-full object-cover rounded-md"
            />
          </div>

          {/* Title */}
          <h1 className="text-lg md:text-xl lg:text-2xl font-title">{movie.titleVi}</h1>

          {/* Extra info */}
          <ul className="text-white text-md mb-4 space-y-2">
            <li className="flex items-center gap-2">
              <i className="pi pi-tags text-yellow-300" />
              <span>{movie.categories.map(c => c.nameVi).join(', ')}</span>
            </li>
            <li className="flex items-center gap-2">
              <i className="pi pi-clock text-yellow-300" />
              <span>
                {movie.duration} {t('card.minute', 'phút')}
              </span>
            </li>
            <li className="flex items-center gap-2">
              <i className="pi pi-globe text-yellow-300" />
              <span>{movie.country}</span>
            </li>
            <li className="flex items-center gap-2">
              <i className="pi pi-align-justify text-yellow-300" />
              <span>{capitalizeFirstLetter(movie.subType)}</span>
            </li>
            <li className="flex items-center gap-2">
              <i className="pi pi-users text-yellow-300" />
              <span>{movie.rating}</span>
            </li>
          </ul>
        </div>

        {/* Cinemas + showtimes */}
        <div className="flex-1">
          {cinemas.length === 0 ? (
            <div className="w-full flex items-center gap-2 border border-gray-300 p-3 rounded-md">
              <i className="pi pi-desktop text-white"></i>
              <p className="text-white">{t('card.noShowtime', 'Chưa có suất chiếu')}</p>
            </div>
          ) : (
            cinemas.map((item, idx) => (
              <div key={idx} className="w-full">
                <div className="w-full flex flex-col md:flex-row gap-5">
                  {/* Cinema info */}
                  <div className="w-full md:w-4/10 flex flex-col gap-1 text-white">
                    <h2 className="text-md md:text-lg lg:text-xl font-semibold">Eagle Cinema</h2>
                    <h2 className="text-xl md:text-2xl lg:text-3xl font-medium">{item.name}</h2>
                    <p className="text-xs md:text-base">
                      {item.addressDetail + ', ' + item.ward + ', ' + item.province}
                    </p>
                  </div>

                  {/* Showtimes */}
                  <div className="w-full md:w-6/10 flex flex-col gap-1">
                    <div className="text-yellow-300 text-sm md:text-xl font-medium">
                      {t('card.showtimeLabel', 'Showtime')}
                    </div>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {item.schedules.map(ti => (
                        <ShowtimeButton
                          key={ti.id}
                          id={ti.id}
                          releaseDateTime={ti.releaseDateTime}
                          isFull={ti.isFull}
                          onClick={onClickShowtime}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                {idx <= cinemas.length - 1 && <Divider className="py-5" />}
              </div>
            ))
          )}
        </div>
      </div>
      <Divider />
    </div>
  );
};

export default CardShowtime;
