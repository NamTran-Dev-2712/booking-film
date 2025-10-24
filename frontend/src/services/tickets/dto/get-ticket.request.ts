import type { MovieType } from '../../../common/constants/movie.constant';
import type { SeatType } from '../../../common/constants/theater.constant';

export interface GetTicketRequest {
  page?: number;
  limit?: number;
  search?: string;
  movieType?: MovieType;
  seatType?: SeatType;
  cinemaId?: number;
}
