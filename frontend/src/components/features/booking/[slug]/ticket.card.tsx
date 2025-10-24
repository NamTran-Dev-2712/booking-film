import type { TicketResponse } from '../../../../services/tickets/dto/get-ticket.response';
import { formatVND } from '../../../../common/helpers/convert.price';
import { useBookingStore, useTicketQty } from '../../../../stores/booking/booking.store';

type Props = {
  ticket: TicketResponse;
};

const TicketCard = ({ ticket }: Props) => {
  const qty = useTicketQty(ticket.id);
  const increaseTicket = useBookingStore(s => s.increaseTicket);

  const increment = () => {
    increaseTicket(ticket);
  };

  const decrement = () => {
    if (qty > 0) {
      useBookingStore.getState().decreaseTicket(ticket.id);
    }
  };

  return (
    <div className="w-full flex justify-center">
      <div className="flex flex-row md:flex-col items-center md:items-start md:max-w-md w-full rounded border border-slate-600 transition-all duration-300 hover:border-blue-500 hover:bg-slate-600/40 p-3 md:p-6 bg-transparent">
        {/* Title */}
        <div className="w-full">
          <h3 className="text-sm md:text-base lg:text-lg font-semibold tracking-wide uppercase text-white">
            {ticket.name}
          </h3>

          {/* Variant */}
          <div className="mt-1 text-xs md:text-sm lg:text-base uppercase tracking-wide text-yellow-300">
            {ticket.seatType}
          </div>

          {/* Price */}
          <div className="mt-2 text-xs md:text-sm lg:text-base text-white/90">
            {formatVND(ticket.price)}
          </div>
        </div>

        {/* Counter */}
        <div className="w-2/5 md:mt-4 inline-flex items-center justify-center gap-3 rounded-md text-white hover:text-black bg-white/30 py-2 hover:bg-yellow-500 transition">
          <button
            type="button"
            className="w-8 h-8 flex items-center justify-center rounded-full text-sm md:text-md lg:text-lg font-bold leading-none hover:bg-[#663399] hover:text-yellow-500 cursor-pointer transition disabled:opacity-50"
            onClick={() => decrement()}
            aria-label="Giảm"
            disabled={qty === 0}
          >
            –
          </button>

          <span className="min-w-6 text-center text-sm md:text-md lg:text-lg font-bold tabular-nums">
            {qty}
          </span>

          <button
            type="button"
            onClick={() => increment()}
            aria-label="Tăng"
            className="w-8 h-8 flex items-center justify-center rounded-full text-sm md:text-md lg:text-lg font-bold leading-none hover:bg-[#663399] hover:text-yellow-500 cursor-pointer transition disabled:opacity-50"
          >
            +
          </button>
        </div>
      </div>
    </div>
  );
};

export default TicketCard;
