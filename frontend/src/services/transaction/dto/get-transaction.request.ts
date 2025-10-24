import type { SnackStatus } from '../../../common/constants/snack.constants';
import type { TransactionStatus } from '../../../common/constants/transaction.constant';

export interface GetTransactionRequest {
  page?: number;
  limit?: number;
  start_date?: Date;
  end_date?: Date;
  status?: TransactionStatus;
  search?: string;
}

export interface UpdateSnackCinemaRequest {
  status: SnackStatus;
}
