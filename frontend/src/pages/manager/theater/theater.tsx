import TheaterManagement from '../../../components/features/manager/theaters/management/theater.management';
import QuickStatistics from '../../../components/features/manager/theaters/management/theater.quick-statistic';

const TheaterPage = () => {
  return (
    <div className="flex flex-col gap-5">
      {/* title */}
      <div>
        <h1 className="text-2xl font-bold">Theaters Management</h1>
        <span className="text-sm text-gray-500">Manage your theaters here</span>
      </div>

      <QuickStatistics />

      <TheaterManagement />
    </div>
  );
};

export default TheaterPage;
