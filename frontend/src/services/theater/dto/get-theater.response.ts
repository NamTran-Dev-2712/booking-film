import type { SeatType } from '../../../common/constants/theater.constant';

export interface TheaterResponse {
  id: number;
  name: string;
  total_seats: number;
  total_seat_maintain: number;
  create_at: Date;
  update_at: Date;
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
  seats: {
    id: number;
    row: number;
    column: number;
    name: string;
    type: SeatType;
    is_maintain: boolean;
    is_center: boolean;
    is_booking?: boolean;
  }[];
}
