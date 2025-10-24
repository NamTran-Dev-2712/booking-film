import { ScheduleStatus } from '@prisma/client';
import { CinemaShowtime } from '../../cinema/dto/get-cinema.response';

export interface ScheduleResponse {
  id: number;
  movie: {
    id: number;
    title_vi: string;
    title_en: string;
    thumbnail: string;
  };
  theater: {
    id: number;
    name: string;
  };
  release_date_time: Date;
  total_seat: number;
  total_booked: number;
  status: ScheduleStatus;
  is_full: boolean;
}

export interface GetScheduleResponse {
  total: number;
  page: number;
  limit: number;
  schedules: ScheduleResponse[];
}

export interface ScheduleByDay {
  date: Date;
  showtimes: CinemaShowtime[];
}

export interface GetDayFutureResponse {
  dates: string[];
}

export interface GetScheduleDetailBooking {
  scheduleByDay: ScheduleByDay[];
  total: number;
}

export interface GetScheduleByIdResponse {
  id: number;
  movie_id: number;
  theater_id: number;
  release_date_time: Date;
  total_seat: number;
  total_booked: number;
  status: ScheduleStatus;
  is_full: boolean;
}

export interface ScheduleQuickBookResponse {
  id: number;
  release_date_time: Date;
  day_vn: string;
  total_booked: number;
  is_full: boolean;
}

export interface GetScheduleQuickBookingResponse {
  schedules: ScheduleQuickBookResponse[];
  total: number;
}
