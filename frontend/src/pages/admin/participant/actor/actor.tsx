import ActorManagement from '../../../../components/features/admin/participant/actors/management/actor.management';
import QuickStatistics from '../../../../components/features/admin/participant/actors/management/actor.quick-statistic';

const ActorPage = () => {
  return (
    <div className="flex flex-col gap-5">
      {/* title */}
      <div>
        <h1 className="text-2xl font-bold">Actors Management</h1>
        <span className="text-sm text-gray-500">Manage your actors here</span>
      </div>

      <QuickStatistics />

      <ActorManagement />
    </div>
  );
};

export default ActorPage;
