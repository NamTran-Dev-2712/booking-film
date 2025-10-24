// src/transactions/dto/get-transaction.request.ts
import { ApiPropertyOptional } from '@nestjs/swagger';
import { TransactionStatus } from '@prisma/client';
import { Type, Transform } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { LIMIT_DEFAULT } from 'src/common/utils/constants/filter.constant';

export class GetTransactionRequestDto {
  @ApiPropertyOptional({ example: 1, description: 'Page number (>= 1)' })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page: number = 1;

  @ApiPropertyOptional({
    example: 10,
    description: `Page size  mặc định ${LIMIT_DEFAULT}`,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  limit: number = LIMIT_DEFAULT;

  @ApiPropertyOptional({
    example: '2025-01-01',
    description: 'Filter from date (inclusive) – ISO date string hoặc epoch ms',
  })
  @Type(() => Date)
  @IsDate()
  @IsOptional()
  start_date?: Date;

  @ApiPropertyOptional({
    example: '2025-01-31',
    description: 'Filter to date (inclusive) – ISO date string hoặc epoch ms',
  })
  @Type(() => Date)
  @IsDate()
  @IsOptional()
  end_date?: Date;

  @ApiPropertyOptional({
    enum: TransactionStatus,
    description: 'Transaction status filter',
    example: TransactionStatus.PENDING,
  })
  @IsEnum(TransactionStatus)
  @IsOptional()
  status?: TransactionStatus;

  @ApiPropertyOptional({
    example: 'orderCode: ABC123',
    description: 'Search text (order code / movie / user, tuỳ BE triển khai)',
  })
  @Transform(({ value }) =>
    typeof value === 'string' && value.trim() === '' ? undefined : value,
  )
  @IsString()
  @MaxLength(200)
  @IsOptional()
  search?: string;
}
