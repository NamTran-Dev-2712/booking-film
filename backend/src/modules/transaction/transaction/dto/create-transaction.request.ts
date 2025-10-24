import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { TransactionStatus } from '@prisma/client';
import { CreateTransactionSnackDto } from '../../transaction_snack/dto/create-transaction-snack.request';
import { CreateTransactionTicketDto } from '../../transaction_ticket/dto/create-transaction-snack.request';

export class CreateTransactionRequest {
  @ApiProperty({ description: 'Slug MovieSnapshot', example: 10 })
  @IsNotEmpty()
  @IsString()
  movieSlug: string;

  @ApiProperty({ description: 'ID người dùng (User.id)', example: 7 })
  @IsNotEmpty()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  userId: number;

  @ApiProperty({ description: 'ID lịch chiếu (Schedule.id)', example: 55 })
  @IsNotEmpty()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  scheduleId: number;

  @ApiProperty({ description: 'Tổng số vé', example: 3 })
  @IsNotEmpty()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  totalTicket: number;

  @ApiProperty({
    description:
      'Tổng tiền giao dịch (Decimal trong Prisma). Nên truyền string để chính xác.',
    example: '270000',
  })
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  totalPrice: number;

  @ApiPropertyOptional({
    description: 'Trạng thái giao dịch',
    enum: TransactionStatus,
    enumName: 'TransactionStatus',
    example: TransactionStatus.PENDING,
  })
  @IsOptional()
  @IsEnum(TransactionStatus)
  status?: TransactionStatus;

  @ApiPropertyOptional({
    description: 'Danh sách vé trong giao dịch',
    type: [CreateTransactionTicketDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateTransactionTicketDto)
  tickets?: CreateTransactionTicketDto[];

  @ApiPropertyOptional({
    description: 'Danh sách snack trong giao dịch',
    type: [CreateTransactionSnackDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateTransactionSnackDto)
  snacks?: CreateTransactionSnackDto[];
}
