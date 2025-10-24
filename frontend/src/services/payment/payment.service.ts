import type { ApiResponse } from '../../types/global/api.response';
import api from '../../config/axios.config';
import type { InforQrcodeResponse } from './dto/get-payment.response';
import axios from 'axios'; // Đảm bảo đã import axios

export const paymentService = {
  getQrByOrderCode: async (orderCode: string): Promise<ApiResponse<InforQrcodeResponse>> => {
    try {
      const response = await api.get<ApiResponse<InforQrcodeResponse>>(`/payment/qr/${orderCode}`);
      return {
        success: true,
        message: response.data.message ?? 'Get qr success',
        data: response.data.data,
      };
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const data = err.response?.data;
        const msg = data?.message ?? err.message ?? 'Network error';

        console.log(`API Error (Payment QR): ${msg}`); // Log thông báo lỗi đã trích xuất

        return {
          success: false,
          message: msg,
        };
      }

      console.error('Unexpected error:', err);
      return {
        success: false,
        message: 'Unexpected error',
      };
    }
  },
};
