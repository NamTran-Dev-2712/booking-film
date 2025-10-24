import { TransactionStatus } from '@prisma/client';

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

export interface SepayResponse {
  gateway: string;
  transactionDate: string;
  accountNumber: string;
  subAccount: string;
  code: string;
  content: string;
  transferType: string;
  description: string;
  transferAmount: number;
  referenceCode: string;
  accumulated: number;
  id: number;
}
