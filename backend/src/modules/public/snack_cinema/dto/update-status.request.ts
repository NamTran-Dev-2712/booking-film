import { ApiProperty } from '@nestjs/swagger';
import { PopcornDrinkType, SnackStatus } from '@prisma/client';
import { IsEnum, IsNotEmpty } from 'class-validator';

export class UpdateSnackCinemaRequest {
  @ApiProperty({
    description: 'Snack status',
    example: 'POPCORN',
    enum: SnackStatus,
    enumName: 'PopcornDrinkType',
  })
  @IsNotEmpty()
  @IsEnum(SnackStatus, {
    message: 'Type must be a valid SnackStatus',
  })
  status: SnackStatus;
}
