import { useQuery } from '@tanstack/react-query';
import { categoryService } from '../services/category/category.service';
import type { GetCategoryRequest } from '../services/category/dto/get-category.request';

export const useCategoryQuery = (request: GetCategoryRequest) => {
  return useQuery({
    queryKey: ['category', request],
    queryFn: () => categoryService.getCategory(request),
    staleTime: 1000 * 60 * 5, // 5 minutes data fresh
    refetchOnWindowFocus: false,
    // refetchOnMount: true, // refetch when component mount
    // refetchOnReconnect: true, // refetch when component reconnect
    select: data => data.data,
  });
};
