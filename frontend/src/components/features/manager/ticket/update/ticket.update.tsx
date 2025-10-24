import { useEffect, useState } from 'react';
import TicketForm from '../ticket.form';
import { ProgressSpinner } from 'primereact/progressspinner';
import { useParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import type { GetTicketByIdResponse } from '../../../../../services/tickets/dto/get-ticket.response';
import { ticketService } from '../../../../../services/tickets/ticket.service';

const TicketUpdate = () => {
  const { id } = useParams<{ id: string }>();
  const [Ticket, setTicket] = useState<GetTicketByIdResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTicket = async () => {
      setLoading(true);
      const response = await ticketService.getTicketById(Number(id));
      if (response.success) {
        setTicket(response.data ?? null);
      } else {
        navigate('/not-found', { replace: true });
      }
      setLoading(false);
    };

    fetchTicket();
  }, [id, navigate]);

  return (
    <div className="flex flex-col items-center justify-around gap-6 p-4 md:p-8">
      {/* title */}
      <h1 className="text-2xl md:text-3xl font-bold tracking-wider text-gray-800">Update Ticket</h1>

      {loading ? (
        <div className="flex flex-col items-center gap-3">
          <ProgressSpinner style={{ width: '50px', height: '50px' }} />
          <span className="text-gray-600 flex items-center gap-2">
            <i className="pi pi-spin pi-refresh" /> Đang tải dữ liệu...
          </span>
        </div>
      ) : (
        <TicketForm isUpdate={true} ticket={Ticket || undefined} />
      )}
    </div>
  );
};

export default TicketUpdate;
