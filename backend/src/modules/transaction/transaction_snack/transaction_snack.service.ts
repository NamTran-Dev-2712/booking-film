import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/common/services/database';
import { CreateTransactionSnackDto } from './dto/create-transaction-snack.request';

@Injectable()
export class TransactionSnackService {
  constructor(private readonly prismaServie: PrismaService) {}

  // async createTransactionSnack(dto:CreateTransactionSnackDto)
  // {
  //     const transactionSnack = await this.prismaServie.transactionSnack.create({
  //         data:dto
  //     })
  //     return transactionSnack
  // }
}
