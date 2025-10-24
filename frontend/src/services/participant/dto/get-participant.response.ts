import type { CountryResponse, MovieResponse } from '../../movie/dto/get-movie.response';

export interface ParticipantResponse {
  id: number;
  name: string;
  slug: string;
  height: number | null;
  country: string | null;
  country_code: string | null;
  avatar: string;
  birthday: Date;
  biography: string | null;
}

export interface GetParticipantResponse {
  participants: ParticipantResponse[];
  total: number;
  page: number;
  limit: number;
}
export interface GetCountryResponse {
  countries: CountryResponse[];
  total: number;
}

export interface GetDetailParticipantResponse extends ParticipantResponse {
  movie: MovieResponse;
}

export interface GetParticipantStatisticResponse {
  total_participant: number;
  increase_in_month: number;
  total_country: number;
  average_age: number;
  average_height: number;
}
