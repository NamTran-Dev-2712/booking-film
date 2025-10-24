import { Module } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { PrismaService } from 'src/common/services/database';
import { PaymentController } from './payment.controller';
import { PaymentsGateway } from './payment.gateway';
import { TransactionModule } from '../transaction/transaction.module';

@Module({
  imports: [TransactionModule],
  controllers: [PaymentController],
  providers: [PaymentService, PaymentsGateway, PrismaService],
  exports: [],
})
export class PaymentModule {}
