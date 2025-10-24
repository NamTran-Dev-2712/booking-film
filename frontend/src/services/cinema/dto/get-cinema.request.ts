import type { CinemaOrderBy } from '../../../common/constants/cinema.constant';
import type { MovieStatus } from '../../../common/constants/movie.constant';

export interface GetCinemaRequest {
  page: number;
  limit: number;
  is_active?: boolean;
  search?: string;
  province?: string;
  orderBy?: CinemaOrderBy;
  has_showtime?: boolean;
}

export interface GetCinemaShowtimeRequest {
  status?: MovieStatus;
}
