import { MovieType, SeatType, TicketStatus } from '@prisma/client';

export interface TicketResponse {
  id: number;
  name: string;
  seatType: SeatType;
  movieType: MovieType;
  price: number;
  cinemaId: number;
  status: TicketStatus;
  cinema?: {
    id: number;
    name: string;
  };
}

export interface GetTicketResponse {
  tickets: TicketResponse[];
  total: number;
  page: number;
  limit: number;
}

export interface GetTicketStatisticResponse {
  total_ticket: number;
  increase_in_month: number;
}
