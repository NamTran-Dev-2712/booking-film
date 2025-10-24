import type { MovieStatus, MovieType, SubType } from '../../../common/constants/movie.constant';

export interface ManufacturerDto {
  id: number;
  name: string;
}

export interface MovieCategoryDto {
  id: number;
  nameVi: string;
  nameEn: string;
}

export interface MovieDto {
  slugVi: string;
  slugEn: string;
  titleVi: string;
  titleEn: string;
  thumbnail: string;
  duration?: number | null;
  rating: number;
  country?: string | null;
  countryCode?: string | null;
  ageCondition?: number | null;
  movieType: MovieType;
  subType: SubType;
  status: MovieStatus;
  categories: MovieCategoryDto[];
}

export interface ShowtimeDto {
  id: number;
  dateVn: string;
  releaseDateTime: Date;
  isFull: boolean;
}

export interface DayGroupDto {
  dateVn: string; // key group
  showtimes: ShowtimeDto[]; // các suất của ngày đó
}

export interface MovieWithGroupedSchedulesDto {
  movie: MovieDto;
  days: DayGroupDto[]; // lịch chiếu đã group theo dateVn
}

export interface GetCinemaMoviesShowtimesResponseDto {
  movies: MovieWithGroupedSchedulesDto[];
  total: number;
}
