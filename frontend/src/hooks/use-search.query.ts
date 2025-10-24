import { useQuery } from '@tanstack/react-query';
import type { GetSearchRequest } from '../services/search/dto/get-search.request';
import { searchService } from '../services/search/search.service';

export const useSearchQuery = (request: GetSearchRequest) => {
  return useQuery({
    queryKey: ['search', request],
    queryFn: () => searchService.getSearch(request),
    staleTime: 1000 * 60 * 5, // 5 minutes data fresh
    refetchOnWindowFocus: false,
    // refetchOnMount: true, // refetch when component mount
    // refetchOnReconnect: true, // refetch when component reconnect
    select: data => data.data,
  });
};
