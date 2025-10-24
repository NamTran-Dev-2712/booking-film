import type {
  MovieStatus,
  SubType,
  MovieType,
  MovieOrderBy,
} from '../../../common/constants/movie.constant';

export interface GetMovieRequest {
  page: number;
  limit: number;
  country_code?: string;
  age_condition?: number;
  start_date?: Date;
  end_date?: Date;
  status?: MovieStatus;
  movie_type?: MovieType;
  year?: number;
  category_id?: number;
  sub_type?: SubType;
  search?: string;
  order_by?: MovieOrderBy;
  has_showtime_cinema_id?: number;
}

export interface GetMovieShowtimeRequest {
  page?: number;
  limit?: number;
  date?: Date;
  cinema_id?: number;
  movie_slug?: string;
  status?: MovieStatus;
}
