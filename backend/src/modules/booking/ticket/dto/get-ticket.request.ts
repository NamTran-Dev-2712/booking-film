import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsInt, IsOptional, Min } from 'class-validator';
import { LIMIT_DEFAULT } from 'src/common/utils/constants/filter.constant';
import { MovieType, SeatType } from '@prisma/client';

export class GetTicketRequest {
  @ApiPropertyOptional({ example: 1, description: 'Page number' })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page: number = 1;

  @ApiPropertyOptional({ example: 10, description: 'Limit' })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  limit: number = LIMIT_DEFAULT;

  @ApiPropertyOptional({
    example: 'Standard',
    description: 'Search by name/cinema',
  })
  @IsOptional()
  search?: string;

  @ApiPropertyOptional({
    example: SeatType.SINGLE,
    description: 'Filter by seat type',
    enum: SeatType,
  })
  @IsEnum(SeatType)
  @IsOptional()
  seatType?: SeatType;

  @ApiPropertyOptional({
    description: 'Loại vé',
    enum: MovieType,
    example: MovieType.TWO_D_MOVIE,
  })
  @IsEnum(MovieType)
  @IsOptional()
  movieType?: MovieType;

  @ApiPropertyOptional({ example: 1, description: 'Filter by cinema ID' })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  cinemaId?: number;
}
