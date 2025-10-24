import { Controller } from '@nestjs/common';
import { TransactionSnackService } from './transaction_snack.service';

@Controller('transaction-snack')
export class TransactionSnackController {
  constructor(
    private readonly transactionSnackService: TransactionSnackService,
  ) {}
}
