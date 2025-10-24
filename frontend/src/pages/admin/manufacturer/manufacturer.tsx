import ManufacturerManagement from '../../../components/features/admin/manufacturers/management/manufacturer.management';
import QuickStatistics from '../../../components/features/admin/manufacturers/management/manufacturer.quick-statistic';

const ManufacturerPage = () => {
  return (
    <div className="flex flex-col gap-5">
      {/* title */}
      <div>
        <h1 className="text-2xl font-bold">Manufacturers Management</h1>
        <span className="text-sm text-gray-500">Manage your manufacturers here</span>
      </div>
      <QuickStatistics />

      <ManufacturerManagement />
    </div>
  );
};

export default ManufacturerPage;
