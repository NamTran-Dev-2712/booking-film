import { useEffect, useState } from 'react';
import type { GetCategoryStatisticResponse } from '../../../../../services/category/dto/get-category.response';
import { categoryService } from '../../../../../services/category/category.service';

const QuickStatistics = () => {
  const [categoryStatistic, setCategoryStatistic] = useState<GetCategoryStatisticResponse | null>(
    null
  );

  useEffect(() => {
    categoryService.getCategoryStatistic().then(response => {
      if (response.success) {
        setCategoryStatistic(response.data || null);
      }
    });
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* total categories */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Total categories</span>
          <i className="pi pi-tag text-white/80"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">{categoryStatistic?.total_category || 0}</span>
          <span className="text-sm text-white/80">
            +{categoryStatistic?.increase_in_month || 0} categories this month
          </span>
        </div>
      </div>

      {/* categories with movie */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-amber-500 to-pink-500 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Movie</span>
          <i className="pi pi-box text-white/80"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">{categoryStatistic?.total_movie || 0}</span>
          <span className="text-sm text-white/80">Across all categories</span>
        </div>
      </div>
    </div>
  );
};

export default QuickStatistics;
