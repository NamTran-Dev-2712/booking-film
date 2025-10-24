import { Card } from 'primereact/card';
import { Tag } from 'primereact/tag';
import { Button } from 'primereact/button';
import type { MovieResponse } from '../../../../services/movie/dto/get-movie.response';
import { useTranslation } from 'react-i18next';

export const HotMovieCard = ({ movie }: { movie: MovieResponse }) => {
  const { t } = useTranslation('header');
  return (
    <Card className="overflow-hidden border border-white/10 bg-transparent shadow-xl shadow-cyan-900/30 backdrop-blur transition duration-300 hover:bg-white/10">
      <div className="relative aspect-[16/9] w-full">
        <img
          src={movie.thumbnail}
          alt={movie.title_vi}
          className="h-full w-full object-cover rounded-2xl"
        />
        <div className="absolute right-3 top-3 flex items-center gap-2 rounded-full bg-black/60 px-2 py-1 text-xs text-white backdrop-blur"></div>
      </div>

      <div className="p-2">
        <div className="flex items-center justify-between">
          <p className="font-medium text-slate-100">{movie.title_vi}</p>
          <Tag value={movie.age_condition ? `${movie.age_condition}+` : '0+'} />
        </div>

        {/* i18n cho nút đặt vé */}
        <Button label={t('quick.bookNow')} className="mt-3 w-full" />
      </div>
    </Card>
  );
};
