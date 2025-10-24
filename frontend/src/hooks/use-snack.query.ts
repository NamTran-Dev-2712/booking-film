import { useQuery } from '@tanstack/react-query';
import type { GetSnackRequest } from '../services/snack/dto/get-snack.request';
import { snackService } from '../services/snack/snack.service';

export const useSnackQuery = (request: GetSnackRequest) => {
  return useQuery({
    queryKey: ['snack', request],
    queryFn: () => snackService.getSnacks(request),
    staleTime: 1000 * 60 * 5, // 5 minutes data fresh
    refetchOnWindowFocus: false,
    // refetchOnMount: true, // refetch when component mount
    // refetchOnReconnect: true, // refetch when component reconnect
    select: data => data.data,
  });
};
