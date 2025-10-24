import type { ApiResponse } from '../../types/global/api.response';
import api from '../../config/axios.config';
import type { CreateCategoryRequest } from './dto/create-category.request';
import type { GetCategoryRequest } from './dto/get-category.request';
import type {
  GetCategoryResponse,
  GetCategoryStatisticResponse,
} from './dto/get-category.response';
import type { UpdateCategoryRequest } from './dto/update-category.request';
import axios from 'axios';

export const categoryService = {
  createCategory: async (request: CreateCategoryRequest): Promise<ApiResponse<null>> => {
    try {
      const response = await api.post<ApiResponse<null>>('/category', request);
      return {
        success: true,
        message: response.data.message ?? 'Create category success',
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

  getCategory: async (request: GetCategoryRequest): Promise<ApiResponse<GetCategoryResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetCategoryResponse>>('/category', {
        params: request,
      });
      return {
        success: true,
        message: response.data.message ?? 'Get category success',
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

  getCategoryStatistic: async (): Promise<ApiResponse<GetCategoryStatisticResponse>> => {
    try {
      const response =
        await api.get<ApiResponse<GetCategoryStatisticResponse>>('/category/statistic');
      return {
        success: true,
        message: response.data.message ?? 'Get category statistic success',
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

  updateCategory: async (
    id: number,
    request: UpdateCategoryRequest
  ): Promise<ApiResponse<null>> => {
    try {
      const response = await api.put<ApiResponse<null>>(`/category/${id}`, request);
      return {
        success: true,
        message: response.data.message ?? 'Update category success',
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

  deleteCategory: async (id: number): Promise<ApiResponse<null>> => {
    try {
      const response = await api.delete<ApiResponse<null>>(`/category/${id}`);
      return {
        success: true,
        message: response.data.message ?? 'Delete category success',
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
