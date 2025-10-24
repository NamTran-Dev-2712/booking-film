import UserManagement from '../../../components/features/admin/users/management/user.management';
import QuickStatistics from '../../../components/features/admin/users/management/user.quick-statistic';

const UserPage = () => {
  return (
    <div className="flex flex-col gap-5">
      {/* title */}
      <div>
        <h1 className="text-2xl font-bold">Users Management</h1>
        <span className="text-sm text-gray-500">Manage your users here</span>
      </div>

      <QuickStatistics />
      <UserManagement />
    </div>
  );
};

export default UserPage;
