import { Module } from '@nestjs/common';
import { TransactionTicketService } from './transaction_ticket.service';
import { TransactionTicketController } from './transaction_ticket.controller';

@Module({
  controllers: [TransactionTicketController],
  providers: [TransactionTicketService],
})
export class TransactionTicketModule {}
