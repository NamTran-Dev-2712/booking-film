import { useQuery } from '@tanstack/react-query';
import type { GetTicketRequest } from '../services/tickets/dto/get-ticket.request';
import { ticketService } from '../services/tickets/ticket.service';
import { useBookingStore } from '../stores/booking/booking.store';

export const useTicketQuery = (request: GetTicketRequest) => {
  return useQuery({
    queryKey: ['ticket', request],
    queryFn: () => ticketService.getTicket(request),
    staleTime: 1000 * 60 * 5, // 5 minutes data fresh
    refetchOnWindowFocus: false,
    refetchOnMount: 'always', // refetch when component mount
    // refetchOnReconnect: true, // refetch when component reconnect
    select: data => data.data,
  });
};

export function useTicketBooking() {
  const cinemaId = useBookingStore(s => s.cinema?.id);
  const movieType = useBookingStore(s => s.movie?.movieType);
  return useQuery({
    queryKey: ['booking-ticket', cinemaId],
    queryFn: () => ticketService.getTicket({ cinemaId, movieType }),
    enabled: !!cinemaId,
    staleTime: 60_000,
    select: data => data.data?.tickets,
  });
}
