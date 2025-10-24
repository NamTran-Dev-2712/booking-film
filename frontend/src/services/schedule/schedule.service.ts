import type { ApiResponse } from '../../types/global/api.response';
import api from '../../config/axios.config';
import type { CreateScheduleRequest } from './dto/create-schedule.request';
import type {
  GetSchdeduleDetailBooking,
  GetScheduleQuickBookingRequest,
  GetScheduleRequest,
} from './dto/get-schedule.request';
import type {
  GetDayFutureResponse,
  GetScheduleByIdResponse,
  GetScheduleDetailBooking,
  GetScheduleQuickBookingResponse,
  GetScheduleResponse,
} from './dto/get-schedule.response';
import type { UpdateScheduleRequest } from './dto/update-schedule.request';
import type { GetDayScheduleRequest } from './dto/get-day-schedule.request';
import axios from 'axios';

const handleAxiosError = (error: unknown, defaultMsg: string, defaultData: unknown = undefined) => {
  if (axios.isAxiosError(error)) {
    // Biến error đã được xác định là AxiosError
    const data = error.response?.data;
    const msg = data?.message ?? error.message ?? defaultMsg;
    console.log(`API Error (Schedule): ${msg}`);
    return { success: false, message: msg, data: defaultData };
  }
  // Lỗi không phải Axios (vẫn là unknown)
  console.error('Unexpected error:', error);
  return { success: false, message: 'Unexpected error', data: defaultData };
};

export const scheduleService = {
  createSchedule: async (data: CreateScheduleRequest): Promise<ApiResponse<null>> => {
    try {
      const response = await api.post<ApiResponse<null>>('/schedule', data);
      return {
        success: true,
        message: response.data.message ?? 'Create schedule success',
        data: response.data.data,
      };
    } catch (error) {
      return handleAxiosError(error, 'Create schedule failed', null) as ApiResponse<null>;
    }
  },

  getSchedule: async (data: GetScheduleRequest): Promise<ApiResponse<GetScheduleResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetScheduleResponse>>('/schedule', {
        params: data,
      });
      return {
        success: true,
        message: response.data.message ?? 'Get schedule success',
        data: response.data.data,
      };
    } catch (error) {
      return handleAxiosError(error, 'Get schedule failed') as ApiResponse<GetScheduleResponse>;
    }
  },
  getScheduleById: async (id: number): Promise<ApiResponse<GetScheduleByIdResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetScheduleByIdResponse>>(`/schedule/${id}`);
      return {
        success: true,
        message: response.data.message ?? 'Get schedule success',
        data: response.data.data,
      };
    } catch (error) {
      return handleAxiosError(error, 'Get schedule failed') as ApiResponse<GetScheduleByIdResponse>;
    }
  },

  getDayFutureActive: async (
    request: GetDayScheduleRequest
  ): Promise<ApiResponse<GetDayFutureResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetDayFutureResponse>>('/schedule/day-future', {
        params: request,
      });
      return {
        success: true,
        message: response.data.message ?? 'Get day schedule success',
        data: response.data.data,
      };
    } catch (error) {
      return handleAxiosError(
        error,
        'Get day schedule failed'
      ) as ApiResponse<GetDayFutureResponse>;
    }
  },

  getScheduleDayBySlugMovie: async (
    slugMovie: string,
    request: GetSchdeduleDetailBooking
  ): Promise<ApiResponse<GetScheduleDetailBooking>> => {
    try {
      const response = await api.get<ApiResponse<GetScheduleDetailBooking>>(
        `/schedule/movie-slug/${slugMovie}`,
        {
          params: request,
        }
      );
      return {
        success: true,
        message: response.data.message ?? 'Get schedule detail booking success',
        data: response.data.data,
      };
    } catch (error) {
      return handleAxiosError(
        error,
        'Get schedule detail booking failed'
      ) as ApiResponse<GetScheduleDetailBooking>;
    }
  },
  getScheduleQuickBooking: async (
    request: GetScheduleQuickBookingRequest
  ): Promise<ApiResponse<GetScheduleQuickBookingResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetScheduleQuickBookingResponse>>(
        `/schedule/quick-booking`,
        {
          params: request,
        }
      );
      return {
        success: true,
        message: response.data.message ?? 'Get schedule quick booking success',
        data: response.data.data,
      };
    } catch (error) {
      return handleAxiosError(
        error,
        'Get schedule quick booking failed'
      ) as ApiResponse<GetScheduleQuickBookingResponse>;
    }
  },

  deleteSchedule: async (id: number): Promise<ApiResponse<null>> => {
    try {
      const response = await api.delete<ApiResponse<null>>(`/schedule/${id}`);
      return {
        success: true,
        message: response.data.message ?? 'Delete schedule success',
        data: response.data.data,
      };
    } catch (error) {
      return handleAxiosError(error, 'Delete schedule failed', null) as ApiResponse<null>;
    }
  },

  activeSchedule: async (id: number): Promise<ApiResponse<null>> => {
    try {
      const response = await api.put<ApiResponse<null>>(`/schedule/${id}/active`);
      return {
        success: true,
        message: response.data.message ?? 'Active schedule success',
        data: response.data.data,
      };
    } catch (error) {
      return handleAxiosError(error, 'Active schedule failed', null) as ApiResponse<null>;
    }
  },

  updateSchedule: async (
    id: number,
    request: UpdateScheduleRequest
  ): Promise<ApiResponse<null>> => {
    try {
      const response = await api.put<ApiResponse<null>>(`/schedule/${id}`, request);
      return {
        success: true,
        message: response.data.message ?? 'Update schedule success',
        data: response.data.data,
      };
    } catch (error) {
      return handleAxiosError(error, 'Update schedule failed', null) as ApiResponse<null>;
    }
  },
};
