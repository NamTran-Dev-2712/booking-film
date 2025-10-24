import { useEffect, useState } from 'react';
import type { GetParticipantStatisticResponse } from '../../../../../../services/participant/dto/get-participant.response';
import { participantService } from '../../../../../../services/participant/participant.service';
import { ParticipantType } from '../../../../../../common/constants/participant.constant';
import { roundToInt } from '../../../../../../common/helpers/round-number';

const QuickStatistics = () => {
  const [directorStatistic, setDirectorStatistic] = useState<
    GetParticipantStatisticResponse | undefined
  >(undefined);

  useEffect(() => {
    getParticipantStatistic();
  }, []);

  const getParticipantStatistic = async () => {
    const response = await participantService.getParticipantStatistic(ParticipantType.DIRECTOR);
    if (response.success) {
      setDirectorStatistic(response.data);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* total directors */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-purple-600 to-indigo-600 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Total directors</span>
          <i className="pi pi-tag text-white/80"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">{directorStatistic?.total_participant}</span>
          <span className="text-sm text-white/80">
            +{directorStatistic?.increase_in_month} directors this month
          </span>
        </div>
      </div>

      {/* total countries */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Total countries</span>
          <i className="pi pi-map-marker text-white/80"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">{directorStatistic?.total_country}</span>
          <span className="text-sm text-white/80">Represented countries</span>
        </div>
      </div>

      {/* average age */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-amber-500 to-orange-500 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Average age</span>
          <i className="pi pi-calendar-minus text-white/80"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">
            {roundToInt(directorStatistic?.average_age || 0)}
          </span>
          <span className="text-sm text-white/80">Years old</span>
        </div>
      </div>

      {/* average height */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Average height</span>
          <i className="pi pi-calculator text-white/80"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">
            {roundToInt(directorStatistic?.average_height || 0)}
          </span>
          <span className="text-sm text-white/80">cm</span>
        </div>
      </div>
    </div>
  );
};

export default QuickStatistics;
