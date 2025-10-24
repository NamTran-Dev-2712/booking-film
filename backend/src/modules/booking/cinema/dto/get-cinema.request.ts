import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
} from 'class-validator';
import { LIMIT_DEFAULT } from 'src/common/utils/constants/filter.constant';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { MovieStatus } from '@prisma/client';

export enum CinemaOrderBy {
  LATEST = 'latest',
  OLDEST = 'oldest',
}

export class GetCinemaRequest {
  @ApiPropertyOptional({ example: 1, description: 'Page number' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  page: number = 1;

  @ApiPropertyOptional({ example: 10, description: 'Limit' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  limit: number = LIMIT_DEFAULT;

  @ApiPropertyOptional({
    description: 'Cinema status',
  })
  @IsOptional()
  @Transform(({ value }) => value === 'true')
  @IsBoolean()
  is_active?: boolean;

  @ApiPropertyOptional({ example: 'Action', description: 'Search' })
  @IsOptional()
  search?: string;

  @ApiPropertyOptional({
    example: 'Hà Nội',
    description: 'Tỉnh thành Việt Nam',
  })
  @IsOptional()
  province?: string;

  @ApiPropertyOptional({
    example: CinemaOrderBy.LATEST,
    description: 'Order cinema',
    enum: CinemaOrderBy,
  })
  @IsEnum(CinemaOrderBy)
  @IsOptional()
  orderBy: CinemaOrderBy = CinemaOrderBy.LATEST;

  @ApiPropertyOptional({
    description: 'Cinema has showtime',
  })
  @IsOptional()
  @Transform(({ value }) => value === 'true')
  @IsBoolean()
  has_showtime?: boolean;
}

export class GetCinemaScheduleRequest {
  @ApiPropertyOptional({
    example: MovieStatus.COMING,
    description: 'Movie status',
    enum: MovieStatus,
  })
  @IsOptional()
  @IsEnum(MovieStatus)
  status?: MovieStatus;
}
