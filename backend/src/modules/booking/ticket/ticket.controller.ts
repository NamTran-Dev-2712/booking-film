import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiOperation,
} from '@nestjs/swagger';
import { Public } from 'src/common/decorators/auth/public.auth';
import { Roles } from 'src/common/decorators/auth/roles.decorator';
import { ApiAdminAuth } from 'src/common/decorators/swagger/api-admin-auth';
import { Role } from '@prisma/client';

import { TicketService } from './ticket.service';
import { GetTicketRequest } from './dto/get-ticket.request';
import { CreateTicketRequest } from './dto/create-ticket.request';
import { UpdateTicketRequest } from './dto/update-ticket.request';
import { GetUser } from 'src/common/decorators/auth/get-user.decorator';
import { PayloadJwt } from 'src/common/interfaces/payload-jwt.interface';

@Controller('ticket')
export class TicketController {
  constructor(private readonly ticketService: TicketService) {}

  @ApiOperation({ summary: 'Get list ticket' })
  @ApiOkResponse({ description: 'Get success' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @Get('/')
  @Public()
  async getTickets(
    @Query() query: GetTicketRequest,
    @GetUser() user: PayloadJwt,
  ) {
    return await this.ticketService.getTickets(query, user);
  }

  @ApiOperation({ summary: 'Get statistic ticket' })
  @ApiOkResponse({ description: 'Get success' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @Roles(Role.MANAGER)
  @Get('/statistic')
  async getTicketStatistic(@GetUser() user: PayloadJwt) {
    return await this.ticketService.getTicketStatistic(user);
  }

  @ApiOperation({ summary: 'Get ticket by id' })
  @ApiOkResponse({ description: 'Get success' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @Get('/:id')
  @Public()
  async getTicketById(@Param('id', ParseIntPipe) id: number) {
    return await this.ticketService.getTicketById(id);
  }

  @ApiAdminAuth('Update Ticket')
  @Put('/:id')
  @Roles(Role.MANAGER)
  async updateTicket(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateTicketRequest,
    @GetUser() user: PayloadJwt,
  ) {
    return await this.ticketService.updateTicket(id, body, user);
  }

  @ApiAdminAuth('Delete Ticket')
  @Delete('/:id')
  @Roles(Role.MANAGER)
  async deleteTicket(
    @Param('id', ParseIntPipe) id: number,
    @GetUser() user: PayloadJwt,
  ) {
    return await this.ticketService.deleteTicket(id, user);
  }

  @ApiAdminAuth('Create Ticket')
  @Post('/')
  @Roles(Role.MANAGER)
  async createTicket(
    @Body() body: CreateTicketRequest,
    @GetUser() user: PayloadJwt,
  ) {
    return await this.ticketService.createTicket(body, user);
  }
}
