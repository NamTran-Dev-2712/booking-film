import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsPositive,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Movie, MovieType, TransactionStatus } from '@prisma/client';

export class CreateTransactionTicketDto {
  @ApiProperty({ description: 'ID ghế (Seat.id)', example: 123 })
  @IsNotEmpty()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  seatId: number;

  @ApiProperty({
    description: 'Loại vé (MovieType)',
    enum: MovieType,
    enumName: 'MovieType',
    example: MovieType.TWO_D_MOVIE,
  })
  @IsNotEmpty()
  @IsEnum(MovieType)
  movieType: MovieType;

  @ApiProperty({
    description:
      'Giá vé (Decimal trong Prisma) — truyền dạng chuỗi để chính xác',
    example: '90000',
  })
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  price: number;
}

export class CreateTransactionSnackDto {
  @ApiProperty({ description: 'ID snack (Snack.id)', example: 45 })
  @IsNotEmpty()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  snackId: number;

  @ApiProperty({ description: 'Số lượng', example: 2 })
  @IsNotEmpty()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  quantity: number;

  @ApiProperty({
    description:
      'Tổng tiền cho snack này (Decimal trong Prisma) — quantity * đơn giá thời điểm mua',
    example: '60000',
  })
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  totalPrice: number;
}

export class CreateTransactionRequest {
  @ApiProperty({
    description:
      'Mã đơn hàng (BigInt trong Prisma). Khuyên dùng string để an toàn độ chính xác.',
    example: '202509250001',
  })
  @IsNotEmpty()
  @IsString()
  orderCode: string;

  @ApiProperty({ description: 'ID MovieSnapshot', example: 10 })
  @IsNotEmpty()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  movieSnapshotId: number;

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
