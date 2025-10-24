import type { MovieType } from '../../../common/constants/movie.constant';
import type { SeatType } from '../../../common/constants/theater.constant';
import type { TicketStatus } from '../../../common/constants/ticket.constants';

export interface TicketResponse {
  id: number;
  name: string;
  seatType: SeatType;
  movieType: MovieType;
  status: TicketStatus;
  price: number;
  cinemaId: number;
}

export interface GetTicketResponse {
  total: number;
  page: number;
  limit: number;
  tickets: TicketResponse[];
}

export interface GetTicketByIdResponse {
  id: number;
  name: string;
  seatType: SeatType;
  movieType: MovieType;
  price: number;
  status: TicketStatus;
  cinemaId: number;
}
export interface GetTicketStatisticResponse {
  total_ticket: number;
  increase_in_month: number;
}
