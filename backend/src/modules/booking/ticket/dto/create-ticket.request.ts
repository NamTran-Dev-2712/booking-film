import { ApiProperty } from '@nestjs/swagger';
import { MovieType, SeatType } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

// Body tạo ticket
export class CreateTicketRequest {
  @ApiProperty({ example: 'Weekday Standard', description: 'Tên loại vé' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({
    description: 'Loại ghế',
    enum: SeatType,
    example: SeatType.COUPLE,
  })
  @IsEnum(SeatType)
  seatType: SeatType;

  @ApiProperty({
    description: 'Loại vé',
    enum: MovieType,
    example: MovieType.TWO_D_MOVIE,
  })
  @IsEnum(MovieType)
  movieType: MovieType;

  @ApiProperty({ example: 90000, description: 'Giá vé (VND)' })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  price: number;
}
