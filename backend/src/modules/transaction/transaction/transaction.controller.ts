import { Body, Controller, Get, Param, Post, Query, Res } from '@nestjs/common';
import { TransactionService } from './transaction.service';
import { CreateTransactionRequest } from './dto/create-transaction.request';
import { Response } from 'express';
import { UpdateTransactionRequest } from './dto/update-transaction.request';
import { GetUser } from 'src/common/decorators/auth/get-user.decorator';
import { Payload } from '@prisma/client/runtime/library';
import { PayloadJwt } from 'src/common/interfaces/payload-jwt.interface';
import { use } from 'passport';
import { GetTransactionRequestDto } from './dto/get-transaction.request';
import { Roles } from 'src/common/decorators/auth/roles.decorator';
import { Role } from '@prisma/client';

@Controller('transaction')
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @Get('')
  @Roles(Role.MANAGER)
  async getTransactionCinema(
    @GetUser() user: PayloadJwt,
    @Query() request: GetTransactionRequestDto,
  ) {
    return await this.transactionService.getTransactionCinema(user, request);
  }

  @Get('user')
  @Roles(Role.USER)
  async getTransactionUser(
    @GetUser() user: PayloadJwt,
    @Query() request: GetTransactionRequestDto,
  ) {
    return await this.transactionService.getTransactionUser(user, request);
  }

  @Get('/statistic')
  @Roles(Role.MANAGER)
  async getTransactionStatistic() {
    return await this.transactionService.getTransacitonStatistic();
  }

  @Get(':orderCode')
  async getTransactionDetailByOrdercode(
    @GetUser() user: PayloadJwt,
    @Param('orderCode') orderCode: string,
  ) {
    return await this.transactionService.getTransactionDetail(user, orderCode);
  }

  @Get('cinema/:orderCode')
  async getTransactionDetailByOrdercodeByCinema(
    @GetUser() user: PayloadJwt,
    @Param('orderCode') orderCode: string,
  ) {
    return await this.transactionService.getTransactionDetailByCinema(
      user,
      orderCode,
    );
  }
  @Get('/status/:orderCode')
  @Roles(Role.USER)
  async getStatusTransaction(@Param('orderCode') orderCode: string) {
    return await this.transactionService.getStatusTransaction(orderCode);
  }

  @Get('qr/:orderCode')
  @Roles(Role.USER)
  async getTicketQr(
    @Param('orderCode') orderCode: string,
    @Res() res: Response,
  ) {
    const { qrPng } = await this.transactionService.generateTicketQr(orderCode);
    res.set({
      'Content-Type': 'image/png',
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': process.env.CLIENT_URL,
    });
    return res.send(qrPng);
  }

  @Post('/')
  @Roles(Role.USER)
  async createTransaction(@Body() query: CreateTransactionRequest) {
    return await this.transactionService.createTransaction(query);
  }
  @Post('/:orderCode')
  @Roles(Role.USER)
  async updateTracnsaction(
    @Param('orderCode') orderCode: string,
    @Body() query: UpdateTransactionRequest,
  ) {
    return await this.transactionService.updateTransactionInPlace(
      orderCode,
      query,
    );
  }
}
