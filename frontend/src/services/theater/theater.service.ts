import type { ApiResponse } from '../../types/global/api.response';
import api from '../../config/axios.config';
import type { CreateTheaterRequest } from './dto/create-theater.request';
import type { GetTheaterRequest } from './dto/get-theater.request';
import type { GetDetailTheaterResponse, GetTheaterResponse } from './dto/get-theater.response';
import type { UpdateTheaterRequest } from './dto/update-theater.request';
import axios from 'axios'; // Import axios for isAxiosError check

export const theaterService = {
  createTheater: async (request: CreateTheaterRequest): Promise<ApiResponse<null>> => {
    try {
      const response = await api.post<ApiResponse<null>>('/theater', request);
      return {
        success: true,
        message: response.data.message ?? 'Create theater success',
        data: response.data.data,
      };
    } catch (err) {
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

  getTheater: async (request: GetTheaterRequest): Promise<ApiResponse<GetTheaterResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetTheaterResponse>>('/theater', {
        params: request,
      });
      return {
        success: true,
        message: response.data.message ?? 'Get theater success',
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

  getDetailTheater: async (id: number): Promise<ApiResponse<GetDetailTheaterResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetDetailTheaterResponse>>(`/theater/${id}`);
      return {
        success: true,
        message: response.data.message ?? 'Get theater success',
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

  getDetailTheaterByScheduleId: async (
    id: number
  ): Promise<ApiResponse<GetDetailTheaterResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetDetailTheaterResponse>>(
        `/theater/schedule/${id}`
      );
      return {
        success: true,
        message: response.data.message ?? 'Get theater success',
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

  deleteTheater: async (id: number): Promise<ApiResponse<null>> => {
    try {
      const response = await api.delete<ApiResponse<null>>(`/theater/${id}`);
      return {
        success: true,
        message: response.data.message ?? 'Delete theater success',
        data: response.data.data,
      };
    } catch (err) {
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

  updateTheater: async (id: number, request: UpdateTheaterRequest): Promise<ApiResponse<null>> => {
    try {
      const response = await api.put<ApiResponse<null>>(`/theater/${id}`, request);
      return {
        success: true,
        message: response.data.message ?? 'Update theater success',
        data: response.data.data,
      };
    } catch (err) {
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
