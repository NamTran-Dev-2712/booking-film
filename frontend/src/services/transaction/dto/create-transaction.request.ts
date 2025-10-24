import type { MovieType } from '../../../common/constants/movie.constant';
import type { TransactionStatus } from '../../../common/constants/transaction.constant';

export interface CreateTransactionTicketDto {
  id: number;
  seatId: number;

  movieType: MovieType;

  price: number;
}

export interface CreateTransactionSnackDto {
  snackId: number;

  quantity: number;

  totalPrice: number;
}
export interface CreateTransactionRequest {
  movieSlug: string;

  userId: number;

  scheduleId: number;

  totalTicket: number;

  totalPrice: number;

  status?: TransactionStatus;

  tickets?: CreateTransactionTicketDto[];

  snacks?: CreateTransactionSnackDto[];
}
