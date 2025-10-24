import { useQuery } from '@tanstack/react-query';
import { cinemaService } from '../services/cinema/cinema.service';
import type {
  GetCinemaRequest,
  GetCinemaShowtimeRequest,
} from '../services/cinema/dto/get-cinema.request';

export const useCinemaQuery = (request: GetCinemaRequest) => {
  return useQuery({
    queryKey: ['cinema', request],
    queryFn: () => cinemaService.getCinemas(request),
    staleTime: 1000 * 60 * 5, // 5 minutes data fresh
    refetchOnWindowFocus: false,
    // refetchOnMount: true, // refetch when component mount
    // refetchOnReconnect: true, // refetch when component reconnect
    select: data => data.data,
  });
};

export const useCinemaShowtimeQuery = (slug: string, request: GetCinemaShowtimeRequest) => {
  return useQuery({
    queryKey: ['cinema-showtime', slug, request],
    queryFn: () => cinemaService.getCinemaShowtime(slug, request),
    staleTime: 1000 * 60 * 5, // 5 minutes data fresh
    refetchOnWindowFocus: false,
    // refetchOnMount: true, // refetch when component mount
    // refetchOnReconnect: true, // refetch when component reconnect
    select: data => data.data,
  });
};
