import {
  MovieStatus,
  MovieType,
  ParticipantType,
  SubType,
} from '@prisma/client';

export interface MovieResponse {
  id: number;
  title_vi: string;
  title_en: string;
  slug_vi: string;
  slug_en: string;
  thumbnail: string;
  premiere_date: Date | null;
  duration: number | null;
  age_condition: number | null;
  status: MovieStatus;
  movie_type?: MovieType;
  rating?: number;
  sub_type?: SubType;
  country: string | null;
  create_at: Date;
}

export interface GetMovieDetailResponse {
  id: number;
  title_vi: string;
  title_en: string;
  description_vi: string;
  description_en: string;
  thumbnail: string;
  premiere_date: Date | null;
  duration: number | null;
  age_condition: number | null;
  status: MovieStatus;
  movie_type?: MovieType;
  rating: number;
  sub_type?: SubType;
  country: string | null;
  country_code: string | null;
  trailer_link: string | null;
  manufacturer: {
    id: number;
    name: string;
  } | null;
  categories: {
    id: number;
    category: {
      id: number;
      nameEn: string;
      nameVi: string;
    };
  }[];
  participants: {
    id: number;
    participant: {
      id: number;
      name: string;
      avatar: string | null;
      type: ParticipantType;
      slug: string;
    };
  }[];
}

export class MovieShowtime {
  movie: {
    slugVi: string;
    slugEn: string;
    titleVi: string;
    titleEn: string;
    thumbnail: string;
    premiereDate?: Date | null;
    duration?: number | null;
    ageCondition: number | null;
    rating: number | null;
    status: MovieStatus;
    movieType: MovieType;
    subType: SubType;
    country: string | null;
    manufacturer: {
      id: number;
      name: string;
    } | null;
    categories: {
      id: number;
      nameEn: string;
      nameVi: string;
    }[];
  };

  cinemas: {
    id: number;
    name: string;
    addressDetail: string;
    ward: string;
    province: string;
    schedules: {
      id: number;
      releaseDateTime: Date;
      dayVn: string;
      isFull: boolean;
    }[];
  }[];
}

export class GetMovieShowtimeResponseDto {
  movies: MovieShowtime[];
  total: number;
  page: number;
  limit: number;
}

export interface CountryResponse {
  country: string | null;
  country_code: string | null;
}

export interface GetFilterResponse {
  countries: CountryResponse[];
  years: { year: number | null }[];
  total: number;
}

export interface GetMovieResponse {
  movies: MovieResponse[];
  total: number;
  page: number;
  limit: number;
}

export interface GetMovieStatisticResponse {
  total_movie: number;
  increase_in_month: number;
  total_showing: number;
  total_coming_soon: number;
  total_inactive: number;
  average_rating: number | null;
  total_vote: number | null;
}
