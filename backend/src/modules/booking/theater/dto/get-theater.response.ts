import { SeatResponse } from '../../seat/dto/seat.response';

export interface TheaterResponse {
  id: number;
  name: string;
  total_seats: number;
  total_seat_maintain: number;
  created_at: Date;
  updated_at: Date;
}

export interface GetTheaterResponse {
  theaters: TheaterResponse[];
  total: number;
  page: number;
  limit: number;
}

export interface GetDetailTheaterResponse {
  theater: {
    id: number;
    cinemaId: number;
    name: string;
    rows: number;
    columns: number;
    total_seats: number;
    total_seat_maintain: number;
  };
  seats: SeatResponse[];
}
