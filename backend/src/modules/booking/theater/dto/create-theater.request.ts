import { ApiProperty } from '@nestjs/swagger';
import { SeatType } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';

export class CreateTheaterRequest {
  @ApiProperty({
    example: 'CGV Aeon Mall Tân Phú',
    description: 'Theater Name',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({ example: '1', description: 'Rows' })
  @IsInt()
  @Type(() => Number)
  @IsNotEmpty()
  rows: number;

  @ApiProperty({ example: '1', description: 'Cols' })
  @IsInt()
  @Type(() => Number)
  @IsNotEmpty()
  cols: number;

  @ApiProperty({ example: '100', description: 'Total Seats' })
  @IsInt()
  @Type(() => Number)
  @IsNotEmpty()
  total_seats: number;

  @ApiProperty({ example: '10', description: 'Total Seats Maintain' })
  @IsInt()
  @Type(() => Number)
  @IsNotEmpty()
  total_seat_maintain: number;

  @IsArray()
  @ArrayMinSize(1, { message: 'Theater must have at least 1 seat' })
  @ValidateNested({ each: true })
  @Type(() => Seat)
  seats: Seat[];
}

export class Seat {
  @ApiProperty({ example: '1', description: 'Rows' })
  @IsInt()
  @Type(() => Number)
  @IsNotEmpty()
  row: number;

  @ApiProperty({ example: '1', description: 'Cols' })
  @IsInt()
  @Type(() => Number)
  @IsNotEmpty()
  col: number;

  @ApiProperty({ example: 'A1', description: 'Seat Name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Seat type of the seat',
    example: SeatType.SINGLE,
    enum: SeatType,
    enumName: 'SeatType',
  })
  @IsNotEmpty()
  @IsEnum(SeatType)
  seat_type: SeatType;

  @ApiProperty({ example: false, description: 'Is maintain seat' })
  @IsBoolean()
  @IsOptional()
  is_maintain: boolean;

  @ApiProperty({ example: false, description: 'Is center seat' })
  @IsBoolean()
  @IsNotEmpty()
  is_center: boolean;
}
