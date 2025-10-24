import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  Param,
  Post,
  Res,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { Public } from 'src/common/decorators/auth/public.auth';
import { SepayResponse } from './dto/payment.response';
import { PaymentsGateway } from './payment.gateway';

@Controller('payment')
export class PaymentController {
  constructor(
    private readonly paymentService: PaymentService,
    private readonly gateway: PaymentsGateway,
  ) {}

  @Get('/qr/:orderCode')
  async getQr(@Param('orderCode') orderCode: string) {
    return await this.paymentService.getQrByOrderCode(orderCode);
  }

  @Post('webhook')
  @Public()
  @HttpCode(200)
  async webhook(
    @Headers('Authorization') sig: string,
    @Body() payload: SepayResponse,
  ) {
    var success = true;
    // 1) Verify chữ ký webhook
    const verify = this.paymentService.verifyWebhook(sig);
    if (!verify) success = false;

    // 2) Lấy orderCode/amount/ndck -> đối soát -> cập nhật DB
    const orderCode = await this.paymentService.markTransactionPaid(payload);

    if (!orderCode) success = false;

    this.gateway.pushToUser(orderCode ?? '', success);

    if (!success) return { success: false };
    return { success: true };
  }
}
