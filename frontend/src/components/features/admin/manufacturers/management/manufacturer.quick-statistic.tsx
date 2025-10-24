import { useEffect, useState } from 'react';
import type { GetManufacturerStatisticResponse } from '../../../../../services/manufacturer/dto/get-manufacturer.response';
import { manufacturerService } from '../../../../../services/manufacturer/manufacturer.service';

const QuickStatistics = () => {
  const [manufacturerStatistic, setManufacturerStatistic] =
    useState<GetManufacturerStatisticResponse | null>(null);

  useEffect(() => {
    manufacturerService.getManufacturerStatistic().then(response => {
      if (response.success) {
        setManufacturerStatistic(response.data || null);
      }
    });
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* total manufacturer */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-blue-600 to-cyan-500 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Total manufacturers</span>
          <i className="pi pi-user text-white/80"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">{manufacturerStatistic?.total || 0}</span>
          <span className="text-sm text-white/80">
            +{manufacturerStatistic?.increase_in_month || 0} manufacturers this month
          </span>
        </div>
      </div>
    </div>
  );
};

export default QuickStatistics;
