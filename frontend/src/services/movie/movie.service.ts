import type { ApiResponse } from '../../types/global/api.response';
import api from '../../config/axios.config';
import type { CreateMovieRequest } from './dto/create-movie.request';
import type {
  GetFilterResponse,
  GetMovieDetailResponse,
  GetMovieResponse,
  GetMovieStatisticResponse,
} from './dto/get-movie.response';
import type { GetMovieRequest, GetMovieShowtimeRequest } from './dto/get-movie.request';
import type { GetMovieShowtimeResponseDto } from './dto/get-movie-showtime.reponse';
import axios from 'axios'; // Đảm bảo đã import axios

export const movieService = {
  createMovie: async (request: CreateMovieRequest | FormData): Promise<ApiResponse<null>> => {
    try {
      const response = await api.post<ApiResponse<null>>('/movie', request, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return {
        success: true,
        message: response.data.message ?? 'Create movie success',
        data: response.data.data,
      };
    } catch (err) {
      // <--- Đã thay đổi
      if (axios.isAxiosError(err)) {
        const data = err.response?.data;
        const msg = data?.message ?? err.message ?? 'Network error';
        console.log(msg);
        return { success: false, message: msg, data: null };
      }
      console.log({ severity: 'error', summary: 'Unexpected error' });
      return { success: false, message: 'Unexpected error', data: null };
    }
  },

  getMovies: async (request: GetMovieRequest): Promise<ApiResponse<GetMovieResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetMovieResponse>>('/movie', { params: request });
      return {
        success: true,
        message: response.data.message ?? 'Get movies success',
        data: response.data.data,
      };
    } catch (err) {
      // <--- Đã thay đổi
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

  getMovieShowtime: async (
    request: GetMovieShowtimeRequest
  ): Promise<ApiResponse<GetMovieShowtimeResponseDto>> => {
    try {
      const response = await api.get<ApiResponse<GetMovieShowtimeResponseDto>>('/movie/showtime', {
        params: request,
      });
      return {
        success: true,
        message: response.data.message ?? 'Get movies showtime success',
        data: response.data.data,
      };
    } catch (err) {
      // <--- Đã thay đổi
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

  getFilterInfo: async (): Promise<ApiResponse<GetFilterResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetFilterResponse>>('/movie/filter');
      return {
        success: true,
        message: response.data.message ?? 'Get movies success',
        data: response.data.data,
      };
    } catch (err) {
      // <--- Đã thay đổi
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

  getMoviesByParticipant: async (slug: string): Promise<ApiResponse<GetMovieResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetMovieResponse>>(`/movie/participant/${slug}`);
      return {
        success: true,
        message: response.data.message ?? 'Get movies success',
        data: response.data.data,
      };
    } catch (err) {
      // <--- Đã thay đổi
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

  getMovieDetail: async (id: number): Promise<ApiResponse<GetMovieDetailResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetMovieDetailResponse>>(`/movie/${id}`);
      return {
        success: true,
        message: response.data.message ?? 'Get movie detail success',
        data: response.data.data,
      };
    } catch (err) {
      // <--- Đã thay đổi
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

  getMovieBySlug: async (slug: string): Promise<ApiResponse<GetMovieDetailResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetMovieDetailResponse>>(`/movie/slug/${slug}`);
      return {
        success: true,
        message: response.data.message ?? 'Get movie detail success',
        data: response.data.data,
      };
    } catch (err) {
      // <--- Đã thay đổi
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

  getMovieStatistic: async (): Promise<ApiResponse<GetMovieStatisticResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetMovieStatisticResponse>>('/movie/statistic');
      return {
        success: true,
        message: response.data.message ?? 'Get movie statistic success',
        data: response.data.data,
      };
    } catch (err) {
      // <--- Đã thay đổi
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

  updateMovie: async (id: number, request: FormData): Promise<ApiResponse<null>> => {
    try {
      const response = await api.put<ApiResponse<null>>(`/movie/${id}`, request, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return {
        success: true,
        message: response.data.message ?? 'Update movie success',
        data: response.data.data,
      };
    } catch (err) {
      // <--- Đã thay đổi
      if (axios.isAxiosError(err)) {
        const data = err.response?.data;
        const msg = data?.message ?? err.message ?? 'Network error';
        console.log(msg);
        return { success: false, message: msg, data: null };
      }
      console.log({ severity: 'error', summary: 'Unexpected error' });
      return { success: false, message: 'Unexpected error', data: null };
    }
  },

  deleteMovie: async (id: number): Promise<ApiResponse<null>> => {
    try {
      const response = await api.delete<ApiResponse<null>>(`/movie/${id}`);
      return {
        success: true,
        message: response.data.message ?? 'Delete movie success',
        data: response.data.data,
      };
    } catch (err) {
      // <--- Đã thay đổi
      if (axios.isAxiosError(err)) {
        const data = err.response?.data;
        const msg = data?.message ?? err.message ?? 'Network error';
        console.log(msg);
        return { success: false, message: msg, data: null };
      }
      console.log({ severity: 'error', summary: 'Unexpected error' });
      return { success: false, message: 'Unexpected error', data: null };
    }
  },
};
