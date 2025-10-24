import { useQuery } from '@tanstack/react-query';
import type { GetUserRequest } from '../services/user/dto/get-user.request';
import { userService } from '../services/user/user.service';

export const useUserQuery = (request: GetUserRequest) => {
  return useQuery({
    queryKey: ['user', request],
    queryFn: () => userService.getUsers(request),
    staleTime: 1000 * 60 * 5, // 5 minutes data fresh
    refetchOnWindowFocus: false,
    // refetchOnMount: true, // refetch when component mount
    // refetchOnReconnect: true, // refetch when component reconnect
    select: data => data.data,
  });
};
