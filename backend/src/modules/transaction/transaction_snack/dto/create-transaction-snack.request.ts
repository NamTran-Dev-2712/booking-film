import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsPositive } from 'class-validator';
import { Type } from 'class-transformer';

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
