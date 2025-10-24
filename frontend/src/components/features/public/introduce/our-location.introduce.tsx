import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cinemaService } from '../../../../services/cinema/cinema.service';
import type { CinemaResponse } from '../../../../services/cinema/dto/get-cinema.response';
import { CinemaCard } from '../../../ui/card/cinema.card';

const OurLocationIntroduce = () => {
  const { t } = useTranslation('introduce');
  const [cinemas, setCinemas] = useState<CinemaResponse[]>([]);

  useEffect(() => {
    const fetchCinemas = async () => {
      const response = await cinemaService.getCinemas({ limit: 999, page: 1 });
      if (response.success) {
        setCinemas(response.data?.cinemas ?? []);
      } else {
        console.log(response);
      }
    };
    fetchCinemas();
  }, []);

  return (
    <div className="w-full px-4 md:px-10 lg:px-20 py-12">
      <h2 className="w-full text-4xl font-bold mb-10 text-center">{t('locations.title')}</h2>

      <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {cinemas.map(cinema => (
          <CinemaCard key={cinema.id} cinema={cinema} />
        ))}
      </div>
    </div>
  );
};

export default OurLocationIntroduce;
