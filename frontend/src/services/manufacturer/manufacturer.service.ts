import type { ApiResponse } from '../../types/global/api.response';
import api from '../../config/axios.config';
import type { CreateManufacturerRequest } from './dto/create-manufacturer.request';
import type { GetManufacturerRequest } from './dto/get-manufacturer.request';
import type {
  GetAllManufacturerResponse,
  GetManufacturerResponse,
  GetManufacturerStatisticResponse,
} from './dto/get-manufacturer.response';
import type { UpdateManufacturerRequest } from './dto/update-manufacturer.request';
import axios from 'axios';

export const manufacturerService = {
  createManufacturer: async (
    request: CreateManufacturerRequest
  ): Promise<ApiResponse<CreateManufacturerRequest>> => {
    try {
      const response = await api.post<ApiResponse<CreateManufacturerRequest>>(
        '/manufacturer',
        request
      );
      return {
        success: true,
        message: response.data.message ?? 'Create manufacturer success',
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

  getManufacturer: async (
    request: GetManufacturerRequest
  ): Promise<ApiResponse<GetManufacturerResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetManufacturerResponse>>('/manufacturer', {
        params: request,
      });
      return {
        success: true,
        message: response.data.message ?? 'Get manufacturer success',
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

  getAllManufacturer: async (): Promise<ApiResponse<GetAllManufacturerResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetAllManufacturerResponse>>('/manufacturer/all');
      return {
        success: true,
        message: response.data.message ?? 'Get manufacturer success',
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

  getManufacturerStatistic: async (): Promise<ApiResponse<GetManufacturerStatisticResponse>> => {
    try {
      const response =
        await api.get<ApiResponse<GetManufacturerStatisticResponse>>('/manufacturer/statistic');
      return {
        success: true,
        message: response.data.message ?? 'Get manufacturer statistic success',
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

  updateManufacturer: async (
    id: number,
    request: UpdateManufacturerRequest
  ): Promise<ApiResponse<null>> => {
    try {
      const response = await api.put<ApiResponse<null>>(`/manufacturer/${id}`, request);
      return {
        success: true,
        message: response.data.message ?? 'Update manufacturer success',
        data: null,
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

  deleteManufacturer: async (id: number): Promise<ApiResponse<null>> => {
    try {
      const response = await api.delete<ApiResponse<null>>(`/manufacturer/${id}`);
      return {
        success: true,
        message: response.data.message ?? 'Delete manufacturer success',
        data: null,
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
