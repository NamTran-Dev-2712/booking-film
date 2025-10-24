import { useEffect, useState } from 'react';
import { ticketService } from '../../../../../services/tickets/ticket.service';
import type { GetTicketStatisticResponse } from '../../../../../services/tickets/dto/get-ticket.response';

const QuickStatistics = () => {
  const [snackStatistic, setSnackStatistic] = useState<GetTicketStatisticResponse | undefined>(
    undefined
  );

  useEffect(() => {
    getTicketStatistic();
  }, []);

  const getTicketStatistic = async () => {
    const response = await ticketService.getTicketStatistic();
    if (response.success) {
      setSnackStatistic(response.data);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* total actors */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-purple-600 to-indigo-600 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Total Tickets</span>
          <i className="pi pi-apple text-white/80"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">{snackStatistic?.total_ticket}</span>
          <span className="text-sm text-white/80">
            +{snackStatistic?.increase_in_month} tickets this month
          </span>
        </div>
      </div>
    </div>
  );
};

export default QuickStatistics;
