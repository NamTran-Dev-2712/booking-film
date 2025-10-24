import TicketCard from './ticket.card';
import { useTicketBooking } from '../../../../hooks/use-ticket';
import TheaterBooking from './theater-booking';
import SnackShowBooking from './snack-show.booking';
import PaymentBooking from './payment-booking';
import { useTranslation } from 'react-i18next';

const Booking = () => {
  const { t } = useTranslation('booking');

  // ticket
  const { data: tickets = [], isLoading, isError } = useTicketBooking();
  const hasTickets = Array.isArray(tickets) && tickets.length > 0;

  return (
    <div className="w-full flex flex-col items-center mt-20 md:mt-30">
      {/* Header */}
      <div className="w-full flex justify-center  mb-12">
        <h1 className="text-lg md:text-3xl lg:text-5xl font-title tracking-wider uppercase">
          {t('ticket.title', { defaultValue: 'Chọn Loại Vé' })}
        </h1>
      </div>

      {/* Ticket list */}
      <div className="w-full max-w-7xl">
        {isLoading ? (
          <div className="py-12 text-center opacity-80">
            {t('ticket.loading', { defaultValue: 'Đang tải vé…' })}
          </div>
        ) : isError ? (
          <div className="py-12 text-center text-red-400">
            {t('ticket.loadError', { defaultValue: 'Không tải được danh sách vé' })}
          </div>
        ) : hasTickets ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 md:gap-6">
            {tickets.map(t => (
              <TicketCard key={t.id} ticket={t} />
            ))}
          </div>
        ) : (
          <div className="max-w-7xl rounded flex items-center border justify-center py-12 gap-3 text-yellow-300">
            <i className="pi pi-ticket text-3xl" />
            <span className="text-sm md:text-base lg:text-3xl">
              {t('ticket.empty', { defaultValue: 'Không có vé nào hoạt động' })}
            </span>
          </div>
        )}
      </div>

      {/* Theater */}
      <div className="w-full flex flex-col justify-center items-center md:mt-30 mb-12">
        <TheaterBooking />
      </div>

      {/* Snack list */}
      <div className="w-full flex flex-col justify-center my-5 md:my-12">
        <SnackShowBooking />
      </div>

      {/* Payment */}
      <div className="w-full flex flex-col justify-center my-5 md:my-12">
        <div className="w-full flex justify-center">
          <h1 className="text-lg md:text-3xl lg:text-5xl font-title tracking-wider uppercase">
            {t('checkout.title', { defaultValue: 'Thanh Toán' })}
          </h1>
        </div>
        <div className="w-full max-w-7xl">
          <PaymentBooking />
        </div>
      </div>
    </div>
  );
};

export default Booking;
