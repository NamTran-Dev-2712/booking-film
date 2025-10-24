import type { MovieStatus, MovieType, SubType } from '../../../common/constants/movie.constant';
import type { ParticipantType } from '../../../common/constants/participant.constant';

export interface MovieResponse {
  id: number;
  title_vi: string;
  title_en: string;
  description_vi: string;
  description_en: string;
  slug_vi: string;
  slug_en: string;
  thumbnail: string;
  premiere_date: Date | null;
  categories: {
    id: number;
    category: {
      id: number;
      nameEn: string;
      nameVi: string;
    };
  }[];
  trailer_link: string | null;
  duration: number | null;
  age_condition: number | null;
  status: MovieStatus;
  movie_type?: MovieType;
  sub_type?: SubType;
  country: string | null;
}

export interface ParticipantMovie {
  id: number;
  name: string;
  avatar: string | null;
  type: ParticipantType;
  slug: string;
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
    participant: ParticipantMovie;
  }[];
}

export interface CountryResponse {
  country: string;
  country_code: string;
}

export interface GetFilterResponse {
  countries: CountryResponse[];
  years: { year: number }[];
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
