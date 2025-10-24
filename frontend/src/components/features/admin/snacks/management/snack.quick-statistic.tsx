import { useEffect, useState } from 'react';
import type { GetSnackStatisticResponse } from '../../../../../services/snack/dto/get-snack.response';
import { snackService } from '../../../../../services/snack/snack.service';

const QuickStatistics = () => {
  const [snackStatistic, setSnackStatistic] = useState<GetSnackStatisticResponse | undefined>(
    undefined
  );

  useEffect(() => {
    getParticipantStatistic();
  }, []);

  const getParticipantStatistic = async () => {
    const response = await snackService.getSnackStatistic();
    if (response.success) {
      setSnackStatistic(response.data);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* total actors */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-purple-600 to-indigo-600 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Total Snacks</span>
          <i className="pi pi-apple text-white/80"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">{snackStatistic?.total_snack}</span>
          <span className="text-sm text-white/80">
            +{snackStatistic?.increase_in_month} snacks this month
          </span>
        </div>
      </div>

      {/* total countries */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Total Popcorn</span>
          <i className="pi pi-paypal text-white/80"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">{snackStatistic?.total_popcorn}</span>
          <span className="text-sm text-white/80">Popcorn</span>
        </div>
      </div>

      {/* average age */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-amber-500 to-orange-500 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Total Drink</span>
          <i className="pi pi-inbox text-white/80"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">{snackStatistic?.total_drink}</span>
          <span className="text-sm text-white/80">Drink</span>
        </div>
      </div>

      {/* average height */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Total Combo</span>
          <i className="pi pi-clone text-white/80"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">{snackStatistic?.total_combo}</span>
          <span className="text-sm text-white/80">Combo</span>
        </div>
      </div>
    </div>
  );
};

export default QuickStatistics;
