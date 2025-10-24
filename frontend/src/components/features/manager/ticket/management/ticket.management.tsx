import { Button } from 'primereact/button';
import TicketFilter from './ticket.filter';
import { useNavigate } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../../common/constants/filter.constants';
import TicketTable from './ticket.table';
import TicketPagination from './ticket.pagination';
import { useTicketQuery } from '../../../../../hooks/use-ticket';
import type { GetTicketRequest } from '../../../../../services/tickets/dto/get-ticket.request';

const TicketManagement = () => {
  const [first, setFirst] = useState(0);
  const navigate = useNavigate();
  const [filter, setFilter] = useState<GetTicketRequest>({
    page: DEFAULT_PAGE,
    limit: DEFAULT_LIMIT,
  });

  const [debouncedFilter, setDebouncedFilter] = useState(filter);
  const { data: Tickets, isLoading } = useTicketQuery(debouncedFilter);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedFilter(filter);
    }, 500);

    return () => clearTimeout(handler);
  }, [filter]);

  const onPageChange = (event: { first: number; rows: number }) => {
    setFirst(event.first);
    const newPage = Math.floor(event.first / event.rows) + 1;
    if (newPage !== filter.page || event.rows !== filter.limit) {
      setFilter(prev => ({
        ...prev,
        page: newPage,
        limit: event.rows,
      }));
    }
  };

  const showingText = useMemo(() => {
    const total = Tickets?.total ?? 0;
    const rows = filter.limit || DEFAULT_LIMIT;
    const start = total === 0 ? 0 : first + 1;
    const end = Math.min(first + rows, total);
    return `Showing ${start} - ${end} of ${total}`;
  }, [Tickets?.total, filter.limit, first]);

  return (
    <div className="flex flex-col gap-4 p-4 bg-white rounded-lg shadow-md">
      <TicketFilter filter={filter} setFilter={setFilter} />

      <div className="flex items-center justify-between gap-4">
        <span className="text-sm text-gray-500">{showingText}</span>
        <Button
          label="Create Ticket"
          icon="pi pi-plus"
          className="py-1.5 bg-slate-950 hover:bg-slate-800 transition-colors"
          onClick={() => navigate('/manager/ticket/create')}
        ></Button>
      </div>

      <div className="overflow-x-auto">
        <TicketTable
          loading={isLoading}
          rows={filter.limit || DEFAULT_LIMIT}
          tickets={Tickets?.tickets || []}
        />
      </div>

      <div className="flex justify-center mt-4">
        <TicketPagination
          first={first}
          rows={filter.limit || DEFAULT_LIMIT}
          totalRecords={Tickets?.total || 0}
          onPageChange={onPageChange}
        />
      </div>
    </div>
  );
};

export default TicketManagement;
