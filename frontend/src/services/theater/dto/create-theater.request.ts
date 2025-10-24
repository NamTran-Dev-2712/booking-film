import type { SeatType } from '../../../common/constants/theater.constant';

export interface CreateTheaterRequest {
  name: string;
  rows: number;
  cols: number;
  total_seats: number;
  seats: Seat[];
}

export interface Seat {
  row: number;
  col: number;
  name: string;
  is_center: boolean;
  seat_type: SeatType;
}
