import api from '../../config/axios.config';
import type { ApiResponse } from '../../types/global/api.response';
import type { GetSearchRequest } from './dto/get-search.request';
import type { GetSearchResponse } from './dto/get-search.response';
import axios from 'axios';

const handleAxiosError = (error: unknown, defaultMsg: string, defaultData: unknown = undefined) => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;
    const msg = data?.message ?? error.message ?? defaultMsg;
    console.log(`API Error (Search): ${msg}`);
    return { success: false, message: msg, data: defaultData };
  }
  console.error('Unexpected error:', error);
  return { success: false, message: 'Unexpected error', data: defaultData };
};

export const searchService = {
  getSearch: async (request: GetSearchRequest): Promise<ApiResponse<GetSearchResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetSearchResponse>>('/search', {
        params: request,
      });
      return {
        success: true,
        message: response.data.message ?? 'Get search success',
        data: response.data.data,
      };
    } catch (error) {
      return handleAxiosError(error, 'Get search failed') as ApiResponse<GetSearchResponse>;
    }
  },
};
