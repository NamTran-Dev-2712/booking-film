import { useQuery } from '@tanstack/react-query';
import type { GetTransactionRequest } from '../services/transaction/dto/get-transaction.request';
import { transactionService } from '../services/transaction/transaction.service';

export const useTransactionQuery = (request: GetTransactionRequest) => {
  return useQuery({
    queryKey: ['transaction', request],
    queryFn: () => transactionService.getTransaction(request),
    staleTime: 1000 * 60 * 5, // 5 minutes data fresh
    refetchOnWindowFocus: false,
    refetchOnMount: 'always', // refetch when component mount
    // refetchOnReconnect: true, // refetch when component reconnect
    select: data => data.data,
  });
};
