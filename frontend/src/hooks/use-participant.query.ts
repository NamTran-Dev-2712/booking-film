import { useQuery } from '@tanstack/react-query';
import { participantService } from '../services/participant/participant.service';
import type { GetParticipantRequest } from '../services/participant/dto/get-participant.request';

export const useParticipantQuery = (request: GetParticipantRequest) => {
  return useQuery({
    queryKey: ['participant', request],
    queryFn: () => participantService.getParticipant(request),
    staleTime: 1000 * 60 * 5, // 5 minutes data fresh
    refetchOnWindowFocus: false,
    // refetchOnMount: true, // refetch when component mount
    // refetchOnReconnect: true, // refetch when component reconnect
    select: data => data.data,
  });
};
