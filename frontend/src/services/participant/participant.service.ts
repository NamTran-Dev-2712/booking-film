import type { ApiResponse } from '../../types/global/api.response';
import api from '../../config/axios.config';
import type { CreateParticipantRequest } from './dto/create-participant.request';
import type {
  GetCountryResponse,
  GetDetailParticipantResponse,
  GetParticipantResponse,
  GetParticipantStatisticResponse,
} from './dto/get-participant.response';
import type { GetParticipantRequest } from './dto/get-participant.request';
import type { UpdateParticipantRequest } from './dto/update-participant.request';
import type { ParticipantType } from '../../common/constants/participant.constant';
import axios from 'axios'; // Đảm bảo đã import axios

// Hàm xử lý lỗi nhất quán
const handleAxiosError = (err: unknown, defaultMsg: string) => {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data;
    // Trích xuất thông báo lỗi từ server, sau đó là lỗi Axios chung, sau đó là lỗi mặc định
    const msg = data?.message ?? err.message ?? defaultMsg;
    // Log thông báo lỗi đã được trích xuất
    console.log(`API Error (${err.response?.status || 'Network'}): ${msg}`);
    return { success: false, message: msg };
  }
  // Lỗi không phải Axios (ví dụ: lỗi code, lỗi mạng cấp thấp)
  console.error('Unexpected error:', err);
  return { success: false, message: 'Unexpected error' };
};

export const participantService = {
  createParticipant: async (
    request: CreateParticipantRequest | FormData
  ): Promise<ApiResponse<null>> => {
    try {
      const response = await api.post<ApiResponse<null>>('/participant', request, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return {
        success: true,
        message: response.data.message ?? 'Create participant success',
        data: response.data.data,
      };
    } catch (error) {
      return { ...handleAxiosError(error, 'Create participant failed'), data: null };
    }
  },

  getParticipant: async (
    request: GetParticipantRequest
  ): Promise<ApiResponse<GetParticipantResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetParticipantResponse>>('/participant', {
        params: request,
      });
      return {
        success: true,
        message: response.data.message ?? 'Get participant success',
        data: response.data.data,
      };
    } catch (error) {
      return handleAxiosError(
        error,
        'Get participant failed'
      ) as ApiResponse<GetParticipantResponse>;
    }
  },

  getCountriesParticipant: async (): Promise<ApiResponse<GetCountryResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetCountryResponse>>('/participant/country');
      return {
        success: true,
        message: response.data.message ?? 'Get country participant success',
        data: response.data.data,
      };
    } catch (error) {
      return handleAxiosError(
        error,
        'Get country participant failed'
      ) as ApiResponse<GetCountryResponse>;
    }
  },

  getParticipantById: async (id: number): Promise<ApiResponse<GetDetailParticipantResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetDetailParticipantResponse>>(
        `/participant/${id}`
      );
      return {
        success: true,
        message: response.data.message ?? 'Get participant success',
        data: response.data.data,
      };
    } catch (error) {
      return handleAxiosError(
        error,
        'Get participant by ID failed'
      ) as ApiResponse<GetDetailParticipantResponse>;
    }
  },
  getParticipantBySlug: async (
    slug: string
  ): Promise<ApiResponse<GetDetailParticipantResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetDetailParticipantResponse>>(
        `/participant/slug/${slug}`
      );
      return {
        success: true,
        message: response.data.message ?? 'Get participant success',
        data: response.data.data,
      };
    } catch (error) {
      return handleAxiosError(
        error,
        'Get participant by slug failed'
      ) as ApiResponse<GetDetailParticipantResponse>;
    }
  },

  getParticipantStatistic: async (
    type?: ParticipantType
  ): Promise<ApiResponse<GetParticipantStatisticResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetParticipantStatisticResponse>>(
        '/participant/statistic',
        {
          params: {
            type,
          },
        }
      );
      return {
        success: true,
        message: response.data.message ?? 'Get participant statistic success',
        data: response.data.data,
      };
    } catch (error) {
      return handleAxiosError(
        error,
        'Get participant statistic failed'
      ) as ApiResponse<GetParticipantStatisticResponse>;
    }
  },

  updateParticipant: async (
    id: number,
    request: UpdateParticipantRequest | FormData
  ): Promise<ApiResponse<null>> => {
    try {
      const response = await api.put<ApiResponse<null>>(`/participant/${id}`, request, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return {
        success: true,
        message: response.data.message ?? 'Update participant success',
        data: response.data.data,
      };
    } catch (error) {
      return { ...handleAxiosError(error, 'Update participant failed'), data: null };
    }
  },

  deleteParticipant: async (id: number): Promise<ApiResponse<null>> => {
    try {
      const response = await api.delete<ApiResponse<null>>(`/participant/${id}`);
      return {
        success: true,
        message: response.data.message ?? 'Delete participant success',
        data: response.data.data,
      };
    } catch (error) {
      return { ...handleAxiosError(error, 'Delete participant failed'), data: null };
    }
  },
};
