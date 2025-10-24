import type { ApiResponse } from '../../types/global/api.response';
import api from '../../config/axios.config';
import type { CreateTicketRequest } from '../tickets/dto/create-ticket.request';
import type { GetTicketRequest } from '../tickets/dto/get-ticket.request';
import type {
  GetTicketResponse,
  GetTicketStatisticResponse,
  TicketResponse,
} from '../tickets/dto/get-ticket.response';
import type { UpdateTicketRequest } from '../tickets/dto/update-ticket.request';
import axios from 'axios';

export const ticketService = {
  createTicket: async (data: CreateTicketRequest): Promise<ApiResponse<null>> => {
    try {
      const response = await api.post<ApiResponse<null>>('/ticket', data);
      return {
        success: true,
        message: response.data.message ?? 'Create Ticket success',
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

  getTicket: async (data: GetTicketRequest): Promise<ApiResponse<GetTicketResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetTicketResponse>>('/ticket', {
        params: data,
      });
      return {
        success: true,
        message: response.data.message ?? 'Get Ticket success',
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

  getTicketById: async (id: number): Promise<ApiResponse<TicketResponse>> => {
    try {
      const response = await api.get<ApiResponse<TicketResponse>>(`/ticket/${id}`);
      return {
        success: true,
        message: response.data.message ?? 'Get Ticket success',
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

  getTicketStatistic: async (): Promise<ApiResponse<GetTicketStatisticResponse>> => {
    try {
      const response = await api.get<ApiResponse<GetTicketStatisticResponse>>('/ticket/statistic');
      return {
        success: true,
        message: response.data.message ?? 'Get ticket statistic success',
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

  deleteTicket: async (id: number): Promise<ApiResponse<null>> => {
    try {
      const response = await api.delete<ApiResponse<null>>(`/ticket/${id}`);
      return {
        success: true,
        message: response.data.message ?? 'Delete Ticket success',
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

  updateTicket: async (id: number, request: UpdateTicketRequest): Promise<ApiResponse<null>> => {
    try {
      const response = await api.put<ApiResponse<null>>(`/ticket/${id}`, request);
      return {
        success: true,
        message: response.data.message ?? 'Update Ticket success',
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
