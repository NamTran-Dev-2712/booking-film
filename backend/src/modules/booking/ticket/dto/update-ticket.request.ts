import { ApiProperty, PartialType } from '@nestjs/swagger';
import { CreateTicketRequest } from './create-ticket.request';
import { TicketStatus } from '@prisma/client';
import { IsEnum } from 'class-validator';
export class UpdateTicketRequest extends PartialType(CreateTicketRequest) {
  @ApiProperty({
    description: 'TicketStatus',
    enum: TicketStatus,
    example: TicketStatus.ACTIVE,
  })
  @IsEnum(TicketStatus)
  status?: TicketStatus;
}
