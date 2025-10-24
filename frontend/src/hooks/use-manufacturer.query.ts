import { useQuery } from '@tanstack/react-query';
import { manufacturerService } from '../services/manufacturer/manufacturer.service';
import type { GetManufacturerRequest } from '../services/manufacturer/dto/get-manufacturer.request';

export const useManufacturerQuery = (request: GetManufacturerRequest) => {
  return useQuery({
    queryKey: ['manufacturer', request],
    queryFn: () => manufacturerService.getManufacturer(request),
    staleTime: 1000 * 60 * 5, // 5 minutes data fresh
    refetchOnWindowFocus: false,
    // refetchOnMount: true, // refetch when component mount
    // refetchOnReconnect: true, // refetch when component reconnect
    select: data => data.data,
  });
};
