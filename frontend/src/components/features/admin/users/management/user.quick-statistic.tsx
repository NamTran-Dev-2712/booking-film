import { useEffect, useState } from 'react';
import { roundToInt } from '../../../../../common/helpers/round-number';
import type { GetUserStatisticResponse } from '../../../../../services/user/dto/get-user.response';
import { userService } from '../../../../../services/user/user.service';

const QuickStatistics = () => {
  const [userStatistic, setUserStatistic] = useState<GetUserStatisticResponse | undefined>(
    undefined
  );

  useEffect(() => {
    getUserStatistic();
  }, []);

  const getUserStatistic = async () => {
    const response = await userService.getUserStatistic();
    if (response.success) {
      setUserStatistic(response.data);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* total users */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-purple-600 to-indigo-600 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Total Users And Manager</span>
          <i className="pi pi-user text-white/80"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">{userStatistic?.total_user_manager}</span>
          <span className="text-sm text-white/80">
            +{userStatistic?.increase_all_in_month} users this month
          </span>
        </div>
      </div>

      {/* total manager */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Total Managers</span>
          <i className="pi pi-cog text-white/80"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">{userStatistic?.total_manager}</span>
          <span className="text-sm text-white/80">Managers</span>
        </div>
      </div>

      {/* average height */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Total Users</span>
          <i className="pi pi-user text-white/80"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">{userStatistic?.total_user}</span>
          <span className="text-sm text-white/80">Users</span>
        </div>
      </div>

      {/* average age */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-amber-500 to-orange-500 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Average age</span>
          <i className="pi pi-calendar-minus text-white/80"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">{roundToInt(userStatistic?.average_age || 0)}</span>
          <span className="text-sm text-white/80">Age</span>
        </div>
      </div>
    </div>
  );
};

export default QuickStatistics;
