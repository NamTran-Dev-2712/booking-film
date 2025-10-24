import TicketManagement from '../../../components/features/manager/ticket/management/ticket.management';
import QuickStatistics from '../../../components/features/manager/ticket/management/ticket.quick-statistic';

const TicketPage = () => {
  return (
    <div className="flex flex-col gap-5">
      {/* title */}
      <div>
        <h1 className="text-2xl font-bold">Tickets Management</h1>
        <span className="text-sm text-gray-500">Manage your Tickets here</span>
      </div>

      <QuickStatistics />

      <TicketManagement />
    </div>
  );
};

export default TicketPage;
