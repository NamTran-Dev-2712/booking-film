import { useQuery } from '@tanstack/react-query';
import { scheduleService } from '../services/schedule/schedule.service';
import type { GetScheduleRequest } from '../services/schedule/dto/get-schedule.request';

export const useScheduleQuery = (request: GetScheduleRequest) => {
  return useQuery({
    queryKey: ['schedule', request],
    queryFn: () => scheduleService.getSchedule(request),
    staleTime: 1000 * 60 * 5, // 5 minutes data fresh
    refetchOnWindowFocus: false,
    refetchOnMount: 'always', // refetch when component mount
    // refetchOnReconnect: true, // refetch when component reconnect
    select: data => data.data,
  });
};
