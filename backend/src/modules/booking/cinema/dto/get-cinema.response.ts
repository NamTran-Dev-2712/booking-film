import { MovieResponse } from 'src/modules/content/movie/dto/get-movie.response';

export interface CinemaResponse {
  id: number;
  name: string;
  slug: string;
  manager: {
    id: number;
    fullName: string;
    avatar: string;
    phone: string;
    email: string;
  };
  province: string;
  ward: string;
  address_detail: string;
  image: string;
  public_id: string;
  is_active: boolean;
}

export interface Province {
  province: string;
}

export interface ProvinceResponse {
  province: Province[];
  total: number;
}

export interface CinemaShowtime {
  id: number;
  name: string;
  province: string;
  ward: string;
  address_detail: string;
  schedules: {
    id: number;
    releaseDateTime: Date;
    day_vn: string;
    isFull: boolean;
  }[];
}

export interface GetCinemaResponse {
  cinemas: CinemaResponse[];
  total: number;
  page: number;
  limit: number;
}

export interface GetCinemaStatisticResponse {
  total_cinema: number;
  increase_in_month: number;
}

export interface GetCinemaWithScheduleResponse {
  cinema: CinemaResponse;
  movie: MovieResponse[];
  schedule: {
    id: number;
    movie_id: number;
    release_date_time: Date;
    date_vn: string;
  }[];
}
