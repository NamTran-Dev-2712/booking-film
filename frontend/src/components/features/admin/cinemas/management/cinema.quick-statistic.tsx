import { useEffect, useState } from 'react';
import type { GetCinemaStatisticResponse } from '../../../../../services/cinema/dto/get-cinema.response';
import { cinemaService } from '../../../../../services/cinema/cinema.service';

const QuickStatistics = () => {
  const [cinemaStatistic, setCinemaStatistic] = useState<GetCinemaStatisticResponse | undefined>(
    undefined
  );

  useEffect(() => {
    getCinemaStatistic();
  }, []);

  const getCinemaStatistic = async () => {
    const response = await cinemaService.getCinemaStatistic();
    if (response.success) {
      setCinemaStatistic(response.data);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* total directors */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-purple-600 to-indigo-600 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Total cinemas</span>
          <i className="pi pi-tag text-white/80"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">{cinemaStatistic?.total_cinema}</span>
          <span className="text-sm text-white/80">
            +{cinemaStatistic?.increase_in_month} cinema this month
          </span>
        </div>
      </div>
    </div>
  );
};

export default QuickStatistics;
