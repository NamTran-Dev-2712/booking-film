import { useEffect, useState } from 'react';
import type { GetMovieStatisticResponse } from '../../../../../services/movie/dto/get-movie.response';
import { movieService } from '../../../../../services/movie/movie.service';

const QuickStatistics = () => {
  const [statistic, setStatistic] = useState<GetMovieStatisticResponse | null>(null);

  const fetchStatistic = async () => {
    const response = await movieService.getMovieStatistic();
    if (response.success) {
      setStatistic(response.data ?? null);
      console.log(response.data);
    }
  };

  useEffect(() => {
    fetchStatistic();
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {/* total movies */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-purple-500 to-blue-600 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Total movies</span>
          <i className="pi pi-tag"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">{statistic?.total_movie ?? 0}</span>
          <span className="text-sm text-white/80">
            +{statistic?.increase_in_month ?? 0} movies this month
          </span>
        </div>
      </div>

      {/* now showing */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-red-500 to-pink-500 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Now showing</span>
          <i className="pi pi-play"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">{statistic?.total_showing ?? 0}</span>
          <span className="text-sm text-white/80">Currently showing</span>
        </div>
      </div>

      {/* coming soon */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-teal-400 to-blue-600 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Coming soon</span>
          <i className="pi pi-calendar"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">{statistic?.total_coming_soon ?? 0}</span>
          <span className="text-sm text-white/80">Upcoming releases</span>
        </div>
      </div>

      {/* not showing */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-gray-400 to-gray-200 text-gray-800">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Not showing</span>
          <i className="pi pi-times"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">{statistic?.total_inactive ?? 0}</span>
          <span className="text-sm text-gray-700">Archived movies</span>
        </div>
      </div>

      {/* avg rating */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-yellow-400 to-red-500 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Avg rating</span>
          <i className="pi pi-star"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">{statistic?.average_rating ?? 0}</span>
          <span className="text-sm text-white/80">Out of 10</span>
        </div>
      </div>

      {/* total votes */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-blue-500 to-purple-600 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Total votes</span>
          <i className="pi pi-users"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">{statistic?.total_vote ?? 0}</span>
          <span className="text-sm text-white/80">Users ratings</span>
        </div>
      </div>
    </div>
  );
};

export default QuickStatistics;
