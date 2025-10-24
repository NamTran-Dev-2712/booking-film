import type { ApiResponse } from '../../types/global/api.response';
import api from '../../config/axios.config';
import type { CreateSnackRequest } from './dto/create-snack.request';
import type { GetSnackRequest, UpdateSnackCinemaRequest } from './dto/get-snack.request';
import type {
  GetSnackResponse,
  GetSnackStatisticResponse,
  SnackResponse,
} from './dto/get-snack.response';
import axios from 'axios'; // Đảm bảo đã import axios

const handleAxiosError = (error: unknown, defaultMsg: string, defaultData: unknown = undefined) => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;
    const msg = data?.message ?? error.message ?? defaultMsg;
    console.log(`API Error (Snack): ${msg}`);
    return { success: false, message: msg, data: defaultData };
  }
  console.error('Unexpected error:', error);
  return { success: false, message: 'Unexpected error', data: defaultData };
};

export const snackService = {
  createSnack: async (request: CreateSnackRequest | FormData): Promise<ApiResponse<null>> => {
    try {
      const response = await api.post<ApiResponse<null>>('/snack', request, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return {
        success: true,
        message: response.data.message ?? 'Create snack success',
        data: response.data.data,
      };
    } catch (error) {
      return handleAxiosError(error, 'Create snack failed', null) as ApiResponse<null>;
    }
  },

  getSnacks: async (request: GetSnackRequest): Promise<ApiResponse<GetSnackResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetSnackResponse>>('/snack', { params: request });
      return {
        success: true,
        message: response.data.message ?? 'Get snack success',
        data: response.data.data,
      };
    } catch (error) {
      return handleAxiosError(error, 'Get snack failed') as ApiResponse<GetSnackResponse>;
    }
  },

  getSnacksByCinemaId: async (request: GetSnackRequest): Promise<ApiResponse<GetSnackResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetSnackResponse>>('/snack/cinema', {
        params: request,
      });
      console.log(request);
      console.log(response.data);
      return {
        success: true,
        message: response.data.message ?? 'Get snack success',
        data: response.data.data,
      };
    } catch (error) {
      return handleAxiosError(error, 'Get snack failed') as ApiResponse<GetSnackResponse>;
    }
  },

  getSnackById: async (id: number): Promise<ApiResponse<SnackResponse>> => {
    try {
      const response = await api.get<ApiResponse<SnackResponse>>(`/snack/${id}`);
      return {
        success: true,
        message: response.data.message ?? 'Get snack detail success',
        data: response.data.data,
      };
    } catch (error) {
      return handleAxiosError(error, 'Get snack detail failed') as ApiResponse<SnackResponse>;
    }
  },

  getSnackStatistic: async (): Promise<ApiResponse<GetSnackStatisticResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetSnackStatisticResponse>>('/snack/statistic');
      return {
        success: true,
        message: response.data.message ?? 'Get snack statistic success',
        data: response.data.data,
      };
    } catch (error) {
      return handleAxiosError(
        error,
        'Get snack statistic failed'
      ) as ApiResponse<GetSnackStatisticResponse>;
    }
  },

  updateSnack: async (id: number, request: FormData): Promise<ApiResponse<null>> => {
    try {
      const response = await api.put<ApiResponse<null>>(`/snack/${id}`, request, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return {
        success: true,
        message: response.data.message ?? 'Update snack success',
        data: response.data.data,
      };
    } catch (error) {
      return handleAxiosError(error, 'Update snack failed', null) as ApiResponse<null>;
    }
  },

  updateStatusSnack: async (
    id: number,
    request: UpdateSnackCinemaRequest
  ): Promise<ApiResponse<null>> => {
    try {
      const response = await api.put<ApiResponse<null>>(`/snack/cinema/${id}`, request);
      return {
        success: true,
        message: response.data.message ?? 'Update status snack success',
        data: response.data.data,
      };
    } catch (error) {
      return handleAxiosError(error, 'Update status snack failed', null) as ApiResponse<null>;
    }
  },

  deleteSnack: async (id: number): Promise<ApiResponse<null>> => {
    try {
      const response = await api.delete<ApiResponse<null>>(`/snack/${id}`);
      return {
        success: true,
        message: response.data.message ?? 'Delete snack success',
        data: response.data.data,
      };
    } catch (error) {
      return handleAxiosError(error, 'Delete snack failed', null) as ApiResponse<null>;
    }
  },
};
