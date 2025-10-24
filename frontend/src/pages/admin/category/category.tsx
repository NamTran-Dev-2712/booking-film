import CategoryManagement from '../../../components/features/admin/category/management/category.management';
import QuickStatistics from '../../../components/features/admin/category/management/category.quick-statistics';

const CategoryPage = () => {
  return (
    <div className="flex flex-col gap-5">
      {/* title */}
      <div>
        <h1 className="text-2xl font-bold">Categories Management</h1>
        <span className="text-sm text-gray-500">Manage your categories here</span>
      </div>

      <QuickStatistics />

      <CategoryManagement />
    </div>
  );
};

export default CategoryPage;
