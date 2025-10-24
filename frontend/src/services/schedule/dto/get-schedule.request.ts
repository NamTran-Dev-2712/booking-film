import type { ScheduleStatus } from '../../../common/constants/schedule.constant';

export interface GetScheduleRequest {
  page?: number;
  limit?: number;
  theater_id?: number;
  start_date?: Date;
  end_date?: Date;
  status?: ScheduleStatus;
}

export interface GetSchdeduleDetailBooking {
  province?: string;
}
export interface GetScheduleQuickBookingRequest {
  movie_slug?: string;
  cinema_id?: number;
  date?: string;
}
