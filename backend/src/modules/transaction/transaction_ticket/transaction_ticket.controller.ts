import { Controller } from '@nestjs/common';
import { TransactionTicketService } from './transaction_ticket.service';

@Controller('transaction-ticket')
export class TransactionTicketController {
  constructor(
    private readonly transactionTicketService: TransactionTicketService,
  ) {}
}
