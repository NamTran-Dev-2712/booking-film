import type { RegisterResponse } from './dto/register.response';
import type { ApiResponse } from '../../types/global/api.response';
import api from '../../config/axios.config';
import type { LoginRequest } from './dto/login.request';
import type { LoginResponse } from './dto/login.response';
import { useAuthStore } from '../../stores/auth.store';
import type { ForgotPasswordSchema } from '../../common/libs/zod/auth/forgot-password.schema';
import type { ResetPasswordRequest } from './dto/reset-password.request';
import axios from 'axios';

export const authService = {
  register: async (request: FormData): Promise<ApiResponse<RegisterResponse>> => {
    try {
      const response = await api.post<ApiResponse<LoginResponse>>('/auth/register', request, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return {
        success: true,
        message: response.data.message ?? 'Register success',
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

  login: async (request: LoginRequest): Promise<ApiResponse<LoginResponse>> => {
    try {
      const response = await api.post<ApiResponse<LoginResponse>>('/auth/login', request);
      if (response.data.data) useAuthStore.getState().setUser(response.data.data);
      return {
        success: true,
        message: response.data.message ?? 'Login success',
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
  forgotPassword: async (request: ForgotPasswordSchema): Promise<ApiResponse<LoginResponse>> => {
    try {
      const response = await api.post<ApiResponse<LoginResponse>>('/auth/forgot-password', request);
      return {
        success: true,
        message: response.data.message ?? 'Please check your email',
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
  resetPassword: async (request: ResetPasswordRequest): Promise<ApiResponse<LoginResponse>> => {
    try {
      console.log(request);
      const response = await api.post<ApiResponse<LoginResponse>>('/auth/reset-password', request);
      return {
        success: true,
        message: response.data.message ?? 'Reset password success',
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

  getProfile: async (): Promise<ApiResponse<LoginResponse>> => {
    try {
      const response = await api.get<ApiResponse<LoginResponse>>('/auth/profile');
      if (response.data.data && response.data.success)
        useAuthStore.getState().setUser(response.data.data);
      return {
        success: true,
        message: response.data.message ?? 'Get profile success',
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

  logout: async (): Promise<ApiResponse<null>> => {
    try {
      const response = await api.post<ApiResponse<null>>('/auth/logout');
      useAuthStore.getState().logout();
      return {
        success: true,
        message: response.data.message ?? 'Logout success',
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
