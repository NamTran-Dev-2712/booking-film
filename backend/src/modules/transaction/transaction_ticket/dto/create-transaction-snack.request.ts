import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsInt, IsNotEmpty, IsPositive } from 'class-validator';
import { Type } from 'class-transformer';
import { MovieType } from '@prisma/client';

export class CreateTransactionTicketDto {
  @ApiProperty({ description: 'ID ticket', example: 123 })
  @IsNotEmpty()
  @Type(() => Number)
  @IsInt()
  id: number;

  @ApiProperty({ description: 'ID ghế (Seat.id)', example: 123 })
  @IsNotEmpty()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  seatId: number;

  @ApiProperty({
    description: 'Loại vé',
    enum: MovieType,
    example: MovieType.TWO_D_MOVIE,
  })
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
