import SnackManagement from '../../../components/features/admin/snacks/management/snack.management';
import QuickStatistics from '../../../components/features/admin/snacks/management/snack.quick-statistic';

const SnackPage = () => {
  return (
    <div className="flex flex-col gap-5">
      {/* title */}
      <div>
        <h1 className="text-2xl font-bold">Snacks Management</h1>
        <span className="text-sm text-gray-500">Manage your snacks here</span>
      </div>

      <QuickStatistics />
      <SnackManagement />
    </div>
  );
};

export default SnackPage;
