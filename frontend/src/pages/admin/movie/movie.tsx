import MovieManagement from '../../../components/features/admin/movies/management/movie.management';
import QuickStatistics from '../../../components/features/admin/movies/management/movie.quick-statistic';

const MoviePage = () => {
  return (
    <div className="flex flex-col gap-5">
      {/* title */}
      <div>
        <h1 className="text-2xl font-bold">Movies Management</h1>
        <span className="text-sm text-gray-500">Manage your movies here</span>
      </div>

      <QuickStatistics />

      <MovieManagement />
    </div>
  );
};

export default MoviePage;
