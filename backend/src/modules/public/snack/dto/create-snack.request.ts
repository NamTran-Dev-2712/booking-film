import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PopcornDrinkType } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsOptional,
  IsEnum,
} from 'class-validator';

export class CreateSnackRequest {
  @ApiProperty({
    description: 'Snack name',
    example: 'Popcorn',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Snack price',
    example: 1800000,
  })
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  price: number;

  @ApiPropertyOptional({
    description: 'Snack thumbnail',
    type: 'string',
    format: 'binary',
  })
  thumbnail?: any;

  @ApiPropertyOptional({
    description: 'Snack description',
    example: 'This is food',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Snack type',
    example: 'POPCORN',
    enum: PopcornDrinkType,
    enumName: 'PopcornDrinkType',
  })
  @IsNotEmpty()
  @IsEnum(PopcornDrinkType, {
    message: 'Type must be a valid PopcornDrinkType',
  })
  type: PopcornDrinkType;
}
