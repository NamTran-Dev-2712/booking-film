import { useQuery } from '@tanstack/react-query';
import { theaterService } from '../services/theater/theater.service';
import type { GetTheaterRequest } from '../services/theater/dto/get-theater.request';

export const useTheaterQuery = (request: GetTheaterRequest) => {
  return useQuery({
    queryKey: ['theater', request],
    queryFn: () => theaterService.getTheater(request),
    staleTime: 1000 * 60 * 5, // 5 minutes data fresh
    refetchOnWindowFocus: false,
    refetchOnMount: 'always', // refetch when component mount
    // refetchOnReconnect: true, // refetch when component reconnect
    select: data => data.data,
  });
};
