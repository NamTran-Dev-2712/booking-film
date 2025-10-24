import {
  MovieStatus,
  MovieType,
  SubType,
  ScheduleStatus,
} from '@prisma/client';

export class ManufacturerDto {
  id: number;
  name: string;
}

export class MovieCategoryDto {
  id: number;
  nameVi: string;
  nameEn: string;
}

export class MovieDto {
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

export class ShowtimeDto {
  id: number;
  dateVn: string;
  releaseDateTime: Date;
  isFull: boolean;
}

export class DayGroupDto {
  dateVn: string; // key group
  showtimes: ShowtimeDto[]; // các suất của ngày đó
}

export class MovieWithGroupedSchedulesDto {
  movie: MovieDto;
  days: DayGroupDto[]; // lịch chiếu đã group theo dateVn
}

export class GetCinemaMoviesShowtimesResponseDto {
  movies: MovieWithGroupedSchedulesDto[];
  total: number;
}
