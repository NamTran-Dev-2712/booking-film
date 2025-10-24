import type { ApiResponse } from '../../types/global/api.response';
import api from '../../config/axios.config';
import type { CreateUserRequest } from './dto/create-user.request';
import type { GetUserRequest } from './dto/get-user.request';
import type { GetUserResponse, GetUserStatisticResponse } from './dto/get-user.response';
import type { UpdatePasswordRequest } from './dto/update-password.request';
import axios from 'axios'; // Import axios for isAxiosError check

export const userService = {
  createUser: async (request: CreateUserRequest | FormData): Promise<ApiResponse<null>> => {
    try {
      const response = await api.post<ApiResponse<null>>('/user', request, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return {
        success: true,
        message: response.data.message ?? 'Create user success',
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

  getManager: async (): Promise<ApiResponse<GetUserResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetUserResponse>>('/user/manager');
      return {
        success: true,
        message: response.data.message ?? 'Get manager success',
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

  getUsers: async (request: GetUserRequest): Promise<ApiResponse<GetUserResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetUserResponse>>('/user', { params: request });
      return {
        success: true,
        message: response.data.message ?? 'Get user success',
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

  getUserById: async (id: number): Promise<ApiResponse<GetUserResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetUserResponse>>(`/user/${id}`);
      return {
        success: true,
        message: response.data.message ?? 'Get user detail success',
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

  getUserStatistic: async (): Promise<ApiResponse<GetUserStatisticResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetUserStatisticResponse>>('/user/statistic');
      return {
        success: true,
        message: response.data.message ?? 'Get user statistic success',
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

  updateUser: async (id: number, request: FormData): Promise<ApiResponse<null>> => {
    try {
      const response = await api.put<ApiResponse<null>>(`/user/${id}`, request, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return {
        success: true,
        message: response.data.message ?? 'Update user success',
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

  updatePassword: async (
    id: number,
    request: UpdatePasswordRequest
  ): Promise<ApiResponse<null>> => {
    try {
      const response = await api.put<ApiResponse<null>>(`/user/${id}/password`, request);
      return {
        success: true,
        message: response.data.message ?? 'Update password success',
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

  updateAvatarUser: async (
    id: number,
    request: FormData
  ): Promise<ApiResponse<{ avatar: string }>> => {
    try {
      const response = await api.put<ApiResponse<{ avatar: string }>>(
        `/user/${id}/avatar`,
        request,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return {
        success: true,
        message: response.data.message ?? 'Update avatar user success',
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

  deleteUser: async (id: number): Promise<ApiResponse<null>> => {
    try {
      const response = await api.delete<ApiResponse<null>>(`/user/${id}`);
      return {
        success: true,
        message: response.data.message ?? 'Delete user success',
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
