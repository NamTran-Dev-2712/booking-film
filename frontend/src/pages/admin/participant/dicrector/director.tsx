import DirectorManagement from '../../../../components/features/admin/participant/directors/management/director.management';
import QuickStatistics from '../../../../components/features/admin/participant/directors/management/director.quick-statistic';

const DirectorPage = () => {
  return (
    <div className="flex flex-col gap-5">
      {/* title */}
      <div>
        <h1 className="text-2xl font-bold">Directors Management</h1>
        <span className="text-sm text-gray-500">Manage your directors here</span>
      </div>

      <QuickStatistics />

      <DirectorManagement />
    </div>
  );
};

export default DirectorPage;
