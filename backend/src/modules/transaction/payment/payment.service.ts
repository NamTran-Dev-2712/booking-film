import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from 'src/common/services/database';
import { InforQrcodeResponse, SepayResponse } from './dto/payment.response';
import { ConfigService } from '@nestjs/config';
import { Decimal } from '@prisma/client/runtime/library';
import { TransactionStatus } from '@prisma/client';
import { TransactionService } from '../transaction/transaction.service';

@Injectable()
export class PaymentService {
  constructor(
    private readonly prismaServie: PrismaService,
    private readonly transactionService: TransactionService,
    private readonly config: ConfigService,
  ) {}

  async getQrByOrderCode(orderCode: string): Promise<InforQrcodeResponse> {
    const bankInfo = this.getBankInfo();
    const { accountNumber, accountName, bankCode, expireMin } = bankInfo;

    const transaction = await this.prismaServie.transaction.findUnique({
      where: { orderCode: BigInt(orderCode) },
    });
    if (!transaction) throw new NotFoundException('Không tìm thấy giao dịch');

    // Prisma Decimal -> number
    const amount =
      typeof (transaction.totalPrice as any)?.toNumber === 'function'
        ? (transaction.totalPrice as unknown as Decimal).toNumber()
        : Number(transaction.totalPrice);

    // ND chuyển khoản (tuỳ bạn quy ước)
    const transferContent = orderCode;

    const qrUrl = this.getImgUrlQr(
      accountNumber,
      bankCode,
      amount,
      transferContent,
    );

    const response: InforQrcodeResponse = {
      orderCode,
      paymentId: orderCode,
      status: TransactionStatus.PENDING,
      qrUrl,
      transferContent,
      amount,
      bankAccount: {
        accountName,
        accountNumber,
        bankCode,
      },
      expiresAt: this.calcExpiresIso(Number(expireMin || 15)),
    };

    return response;
  }

  verifyWebhook(sig: string) {
    // Tách phần sau "Apikey "
    const parts = sig.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Apikey') return false;

    const providedKey = parts[1];
    const expectedKey = this.config.get<string>('WEBHOOK_SIGNATURE');
    if (providedKey != expectedKey) return false;
    return true;
  }

  async markTransactionPaid(payload: SepayResponse) {
    const { transferAmount, content } = payload;

    const orderCode = this.extractOrderCode(content);

    if (orderCode == null) {
      return null;
    }

    const transaction = await this.prismaServie.transaction.findUniqueOrThrow({
      where: { orderCode: BigInt(orderCode) },
    });
    if (transaction.status != TransactionStatus.PENDING) return null;

    if (Decimal(transferAmount) < transaction.totalPrice) return null;

    await this.transactionService.updateTransactionSuccess(orderCode);

    return orderCode;
  }

  extractOrderCode(content?: string | null): string | null {
    if (!content) return null;

    const mPay = content.match(/\bPAY\s+(\d{15,})\b/i);
    if (mPay) return mPay[1];

    const mLast = content.match(/(\d{15,})(?!.*\d)/);
    return mLast ? mLast[1] : null;
  }

  getBankInfo() {
    const accountNumber = this.config.get<string>('BANK_ACCOUNT_NUMBER') ?? '';
    const accountName = this.config.get<string>('BANK_ACCOUNT_NAME') ?? '';
    const bankCode = this.config.get<string>('BANK_BANK_CODE') ?? '';
    const expireMin = this.config.get<string>('QR_EXPIRES_MIN') ?? '15';
    return { accountNumber, accountName, bankCode, expireMin };
  }

  private calcExpiresIso(ttlMin: number) {
    const d = new Date();
    d.setMinutes(d.getMinutes() + (Number.isFinite(ttlMin) ? ttlMin : 15));
    return d.toISOString();
  }

  getImgUrlQr(
    accountNumber: string,
    bank: string,
    amount: number,
    des: string,
  ) {
    const query = new URLSearchParams({
      acc: accountNumber,
      bank,
      amount: String(amount),
      des,
    }).toString();

    return `https://qr.sepay.vn/img?${query}`;
  }
}
