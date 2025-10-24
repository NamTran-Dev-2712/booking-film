import { CountryResponse } from '../../movie/dto/get-movie.response';

export interface ParticipantResponse {
  id: number;
  name: string;
  slug: string;
  biography: string | null;
  height: number | null;
  country_code: string | null;
  country: string | null;
  avatar: string | null;
  birthday: Date | null;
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
  biography: string | null;
}

export interface GetParticipantStatisticResponse {
  total_participant: number;
  increase_in_month: number;
  total_country: number;
  average_age: number;
  average_height: number;
}
