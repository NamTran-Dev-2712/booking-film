import { Movie, MovieType, SeatType, TransactionStatus } from '@prisma/client';

export interface TransactionSnackResponse {
  id: number;
  transactionId: number;
  snackId: number;
  quantity: number;
  totalPrice: number;
  createdAt: Date;
  status: TransactionStatus;
  updatedAt: Date;
}

export interface TransactionStatisticResponse {
  total_transaction: number;
  increase_in_month: number;
  total_succses: number;
  total_pending: number;
}

export interface TransactionTicketResponse {
  id: number;
  transactionId: number;
  seatId: number;
  quantity: number;
  totalPrice: number;
  createdAt: Date;
  status: TransactionStatus;
  updatedAt: Date;
}
export interface TransactionMovieDTO {
  movieTitle: string;
  thumbnail: string;
}

export interface TransactionScheduleDTO {
  scheduleDate: string;
  scheduleAt: Date;
}

/** Thông tin rạp */
export interface TransactionCinemaDTO {
  name: string;
  province: string;
  ward: string;
  addressDetail: string;
}

/** Dòng vé trong giao dịch */
export interface TransactionTicketDTO {
  id: number;
  seatName: string;
  seatId: number;
  seatType: SeatType;
  movieType: MovieType;
  price: number;
}

/** Dòng bắp/nước trong giao dịch */
export interface TransactionSnackDTO {
  id: number;
  snackName: string;
  snackId: number;
  thumbnail: string;
  quantity: number;
  totalPrice: number;
}

/** Bản tóm tắt giao dịch (dùng trong list) */
export interface TransactionResponse {
  id: number;
  orderCode: string;
  movie: TransactionMovieDTO;
  theaterName: string;
  schedule: TransactionScheduleDTO;
  cinema: TransactionCinemaDTO;
  totalPrice: number;
  totalTicket: number;
  createdAt: string;
  status: TransactionStatus;
  updatedAt: string;
}

export interface TransactionDetail extends TransactionResponse {
  tickets: TransactionTicketDTO[];
  snacks: TransactionSnackDTO[];
}

export interface GetListTransactionResponse {
  transactions: TransactionResponse[];
  total: number;
  page: number;
  limit: number;
}
