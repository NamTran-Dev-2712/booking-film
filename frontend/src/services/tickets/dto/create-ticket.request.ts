import type { MovieType } from '../../../common/constants/movie.constant';
import type { SeatType } from '../../../common/constants/theater.constant';
import type { Day } from '../../../common/constants/ticket.constants';

export interface CreateTicketRequest {
  name: string;
  seatType: SeatType;
  movieType: MovieType;
  price: number;
}

export interface CreateTicketRule {
  id: number;
  day: Day;
  price: number;
}
