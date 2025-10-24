import CinemaManagement from '../../../components/features/admin/cinemas/management/cinema.management';
import QuickStatistics from '../../../components/features/admin/cinemas/management/cinema.quick-statistic';

const CinemaPage = () => {
  return (
    <div className="flex flex-col gap-5">
      {/* title */}
      <div>
        <h1 className="text-2xl font-bold">Cinemas Management</h1>
        <span className="text-sm text-gray-500">Manage your cinemas here</span>
      </div>

      <QuickStatistics />
      <CinemaManagement />
    </div>
  );
};

export default CinemaPage;
