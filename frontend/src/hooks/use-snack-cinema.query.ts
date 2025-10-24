import { useQuery } from '@tanstack/react-query';
import type { GetSnackRequest } from '../services/snack/dto/get-snack.request';
import { snackService } from '../services/snack/snack.service';
import { useBookingStore } from '../stores/booking/booking.store';

export const useSnackCinemaQuery = (request: GetSnackRequest) => {
  return useQuery({
    queryKey: ['snack', request],
    queryFn: () => snackService.getSnacksByCinemaId(request),
    staleTime: 1000 * 60 * 5, // 5 minutes data fresh
    refetchOnWindowFocus: false,
    // refetchOnMount: true, // refetch when component mount
    // refetchOnReconnect: true, // refetch when component reconnect
    select: data => data.data,
  });
};

export function useSnackBooking() {
  const cinemaId = useBookingStore(s => s.cinema?.id);
  return useQuery({
    queryKey: ['booking-snack', cinemaId],
    queryFn: () => snackService.getSnacksByCinemaId({ cinemaId: cinemaId, limit: 999, page: 1 }),
    enabled: !!cinemaId,
    staleTime: 60_000,
    select: res => res.data?.snacks,
  });
}
