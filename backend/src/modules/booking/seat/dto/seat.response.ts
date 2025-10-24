import { SeatType } from '@prisma/client';

export interface SeatResponse {
  id: number;
  row: number;
  column: number;
  name: string;
  type: SeatType;
  is_maintain: boolean;
  is_center: boolean;
  is_booking?: boolean;
}
