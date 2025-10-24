import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { MovieType, SubType } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateCinemaRequest {
  @ApiProperty({ example: 'CGV Aeon Mall Tân Phú', description: 'Tên rạp' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({
    example: 'Hà Nội',
    description: 'Tỉnh thành Việt Nam',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  province: string;

  @ApiProperty({
    example: '1',
    description: 'Id manager',
  })
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  userId: number;

  @ApiPropertyOptional({
    description: 'Cinema image',
    type: 'string',
    format: 'binary',
  })
  image?: any;

  @ApiProperty({
    example: 'Nội Bài',
    description: 'Xã Việt Nam',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  ward: string;

  @ApiProperty({
    example: 'Số 1 đường ABC, phường XYZ',
    description: 'Địa chỉ chi tiết',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  addressDetail: string;
}
