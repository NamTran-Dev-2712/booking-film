import { Module } from '@nestjs/common';
import { TransactionSnackService } from './transaction_snack.service';
import { TransactionSnackController } from './transaction_snack.controller';
import { PrismaService } from 'src/common/services/database';

@Module({
  controllers: [TransactionSnackController],
  providers: [TransactionSnackService, PrismaService],
})
export class TransactionSnackModule {}
