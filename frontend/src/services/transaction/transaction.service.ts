import type { ApiResponse } from '../../types/global/api.response';
import api from '../../config/axios.config';
import type {
  GetListTransactionResponse,
  GetTransactionResponse,
  TransactionDetail,
  TransactionResponse,
  TransactionStatisticResponse,
} from './dto/transaction.response';
import type { CreateTransactionRequest } from './dto/create-transaction.request';
import type { UpdateTransactionRequest } from './dto/update-transaction.request';
import type { GetTransactionRequest } from './dto/get-transaction.request';
import axios from 'axios'; // Import axios for isAxiosError check

export const transactionService = {
  getTransaction: async (
    request: GetTransactionRequest
  ): Promise<ApiResponse<GetListTransactionResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetListTransactionResponse>>(`/transaction`, {
        params: request,
      });
      return {
        success: true,
        message: response.data.message ?? 'Get transaction success',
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
  getTransactionByUser: async (
    request: GetTransactionRequest
  ): Promise<ApiResponse<GetListTransactionResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetListTransactionResponse>>(`/transaction/user`, {
        params: request,
      });
      return {
        success: true,
        message: response.data.message ?? 'Get transaction success',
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

  getTransactionDetailByOrderCodeByCinema: async (
    orderCode: string
  ): Promise<ApiResponse<TransactionDetail>> => {
    try {
      const response = await api.get<ApiResponse<TransactionDetail>>(
        `/transaction/cinema/${orderCode}`
      );
      return {
        success: true,
        message: response.data.message ?? 'Get transaction success',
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

  getTransactionDetailByOrderCode: async (
    orderCode: string
  ): Promise<ApiResponse<TransactionDetail>> => {
    try {
      const response = await api.get<ApiResponse<TransactionDetail>>(`/transaction/${orderCode}`);
      return {
        success: true,
        message: response.data.message ?? 'Get transaction success',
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
  createTransaction: async (
    request: CreateTransactionRequest
  ): Promise<ApiResponse<GetTransactionResponse>> => {
    try {
      const response = await api.post<ApiResponse<GetTransactionResponse>>('/transaction', request);
      return {
        success: true,
        message: response.data.message ?? 'Create transaction success',
        data: response.data.data,
      };
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const data = err.response?.data;
        const msg = data?.message ?? err.message ?? 'Network error';
        console.log(msg);
        // Note: Returning 'data: undefined' for failure to match successful return type structure if not explicitly handled
        return { success: false, message: msg, data: undefined };
      }
      console.log({ severity: 'error', summary: 'Unexpected error' });
      return { success: false, message: 'Unexpected error', data: undefined };
    }
  },

  updateTransaction: async (
    orderCode: string,
    request: UpdateTransactionRequest
  ): Promise<ApiResponse<GetTransactionResponse>> => {
    try {
      const response = await api.post<ApiResponse<GetTransactionResponse>>(
        `/transaction/${orderCode}`,
        request
      );
      return {
        success: true,
        message: response.data.message ?? 'Update transaction success',
        data: response.data.data,
      };
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const data = err.response?.data;
        const msg = data?.message ?? err.message ?? 'Network error';
        console.log(msg);
        // Note: Returning 'data: undefined' for failure to match successful return type structure if not explicitly handled
        return { success: false, message: msg, data: undefined };
      }
      console.log({ severity: 'error', summary: 'Unexpected error' });
      return { success: false, message: 'Unexpected error', data: undefined };
    }
  },
  getTransactionStatus: async (orderCode: string): Promise<ApiResponse<TransactionResponse>> => {
    try {
      const response = await api.get<ApiResponse<TransactionResponse>>(
        `/transaction/status/${orderCode}`
      );
      return {
        success: true,
        message: response.data.message ?? 'Get transaction success',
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

  getTransactionStatistic: async (): Promise<ApiResponse<TransactionStatisticResponse>> => {
    try {
      const response =
        await api.get<ApiResponse<TransactionStatisticResponse>>(`/transaction/statistic`);
      return {
        success: true,
        message: response.data.message ?? 'Get transaction statistic success',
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
