import ScheduleManagement from '../../../components/features/manager/schedules/management/schedule.management';
import QuickStatistics from '../../../components/features/manager/schedules/management/schedule.quick-statistic';

const SchedulePage = () => {
  return (
    <div className="flex flex-col gap-5">
      {/* title */}
      <div>
        <h1 className="text-2xl font-bold">Schedule Management</h1>
        <span className="text-sm text-gray-500">Manage your schedules here</span>
      </div>

      <QuickStatistics />

      <ScheduleManagement />
    </div>
  );
};

export default SchedulePage;
