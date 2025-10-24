import type { TransactionStatus } from '../../../common/constants/transaction.constant';

export interface InforQrcodeResponse {
  orderCode: string;
  paymentId: string;
  status: TransactionStatus;
  qrUrl: string;
  transferContent: string;
  amount: number;
  bankAccount: {
    accountName: string;
    accountNumber: string;
    bankCode: string;
  };
  expiresAt: string | null;
}
