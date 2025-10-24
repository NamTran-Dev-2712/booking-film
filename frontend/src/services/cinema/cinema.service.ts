import type { ApiResponse } from '../../types/global/api.response';
import api from '../../config/axios.config';
import type { CreateCinemaRequest } from './dto/create-cinema.request';
import type { GetCinemaRequest, GetCinemaShowtimeRequest } from './dto/get-cinema.request';
import type {
  CinemaResponse,
  GetCinemaResponse,
  GetCinemaStatisticResponse,
  ProvinceResponse,
} from './dto/get-cinema.response';
import type { GetCinemaMoviesShowtimesResponseDto } from './dto/get-cinema-schedule.response';
import axios from 'axios';

export const cinemaService = {
  createCinema: async (request: CreateCinemaRequest | FormData): Promise<ApiResponse<null>> => {
    try {
      const response = await api.post<ApiResponse<null>>('/cinema', request, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return {
        success: true,
        message: response.data.message ?? 'Create cinema success',
        data: response.data.data,
      };
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const data = err.response?.data;
        const msg = data?.message ?? err.message ?? 'Network error';
        console.log(msg);
        return { success: false, message: msg };
      }
      console.log({ severity: 'error', summary: 'Unexpected error' });
      return { success: false, message: 'Unexpected error' };
    }
  },

  getCinemas: async (request: GetCinemaRequest): Promise<ApiResponse<GetCinemaResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetCinemaResponse>>('/cinema', {
        params: request,
      });
      return {
        success: true,
        message: response.data.message ?? 'Get cinema success',
        data: response.data.data,
      };
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const data = err.response?.data;
        const msg = data?.message ?? err.message ?? 'Network error';
        console.log(msg);
        return { success: false, message: msg };
      }
      console.log({ severity: 'error', summary: 'Unexpected error' });
      return { success: false, message: 'Unexpected error' };
    }
  },

  getCinemaShowtime: async (
    slug: string,
    request: GetCinemaShowtimeRequest
  ): Promise<ApiResponse<GetCinemaMoviesShowtimesResponseDto>> => {
    try {
      const response = await api.get<ApiResponse<GetCinemaMoviesShowtimesResponseDto>>(
        `/cinema/showtime/${slug}`,
        {
          params: request,
        }
      );
      return {
        success: true,
        message: response.data.message ?? 'Get cinema showtime success',
        data: response.data.data,
      };
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const data = err.response?.data;
        const msg = data?.message ?? err.message ?? 'Network error';
        console.log(msg);
        return { success: false, message: msg };
      }
      console.log({ severity: 'error', summary: 'Unexpected error' });
      return { success: false, message: 'Unexpected error' };
    }
  },

  getCinemaProvince: async (): Promise<ApiResponse<ProvinceResponse>> => {
    try {
      const response = await api.get<ApiResponse<ProvinceResponse>>('/cinema/province');
      return {
        success: true,
        message: response.data.message ?? 'Get cinema province success',
        data: response.data.data,
      };
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const data = err.response?.data;
        const msg = data?.message ?? err.message ?? 'Network error';
        console.log(msg);
        return { success: false, message: msg };
      }
      console.log({ severity: 'error', summary: 'Unexpected error' });
      return { success: false, message: 'Unexpected error' };
    }
  },

  getCinemaDetail: async (id: number): Promise<ApiResponse<CinemaResponse>> => {
    try {
      const response = await api.get<ApiResponse<CinemaResponse>>(`/cinema/${id}`);
      return {
        success: true,
        message: response.data.message ?? 'Get cinema detail success',
        data: response.data.data,
      };
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const data = err.response?.data;
        const msg = data?.message ?? err.message ?? 'Network error';
        console.log(msg);
        return { success: false, message: msg };
      }
      console.log({ severity: 'error', summary: 'Unexpected error' });
      return { success: false, message: 'Unexpected error' };
    }
  },

  getCinemaDetailBySlug: async (slug: string): Promise<ApiResponse<CinemaResponse>> => {
    try {
      const response = await api.get<ApiResponse<CinemaResponse>>(`/cinema/slug/${slug}`);
      return {
        success: true,
        message: response.data.message ?? 'Get cinema detail success',
        data: response.data.data,
      };
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const data = err.response?.data;
        const msg = data?.message ?? err.message ?? 'Network error';
        console.log(msg);
        return { success: false, message: msg };
      }
      console.log({ severity: 'error', summary: 'Unexpected error' });
      return { success: false, message: 'Unexpected error' };
    }
  },

  getCinemaStatistic: async (): Promise<ApiResponse<GetCinemaStatisticResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetCinemaStatisticResponse>>('/cinema/statistic');
      return {
        success: true,
        message: response.data.message ?? 'Get cinema statistic success',
        data: response.data.data,
      };
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const data = err.response?.data;
        const msg = data?.message ?? err.message ?? 'Network error';
        console.log(msg);
        return { success: false, message: msg };
      }
      console.log({ severity: 'error', summary: 'Unexpected error' });
      return { success: false, message: 'Unexpected error' };
    }
  },

  updateCinema: async (id: number, request: FormData): Promise<ApiResponse<null>> => {
    try {
      const response = await api.put<ApiResponse<null>>(`/cinema/${id}`, request, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return {
        success: true,
        message: response.data.message ?? 'Update cinema success',
        data: response.data.data,
      };
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const data = err.response?.data;
        const msg = data?.message ?? err.message ?? 'Network error';
        console.log(msg);
        return { success: false, message: msg };
      }
      console.log({ severity: 'error', summary: 'Unexpected error' });
      return { success: false, message: 'Unexpected error' };
    }
  },
};
