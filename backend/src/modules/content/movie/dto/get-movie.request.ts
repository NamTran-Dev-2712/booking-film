import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  Min,
} from 'class-validator';
import { LIMIT_DEFAULT } from 'src/common/utils/constants/filter.constant';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { MovieStatus, MovieType, SubType } from '@prisma/client';

export enum MovieOrderBy {
  LATEST = 'latest',
  OLDEST = 'oldest',
  VOTE_ASC = 'vote_asc',
  VOTE_DESC = 'vote_desc',
}

export class GetMovieRequest {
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

  @ApiPropertyOptional({ example: 'VN', description: 'Country code' })
  @IsOptional()
  @IsString()
  country_code?: string;

  @ApiPropertyOptional({ example: 1, description: 'category id' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  category_id?: number;

  @ApiPropertyOptional({
    example: MovieStatus.COMING,
    description: 'Movie status',
    enum: MovieStatus,
  })
  @IsOptional()
  @IsEnum(MovieStatus)
  status?: MovieStatus;

  @ApiPropertyOptional({
    example: MovieOrderBy.LATEST,
    description: 'Movie order by',
    enum: MovieOrderBy,
  })
  @IsOptional()
  @IsEnum(MovieOrderBy)
  order_by?: MovieOrderBy;

  @ApiPropertyOptional({
    example: '2023-01-01',
    description: 'Start date',
  })
  @IsOptional()
  @IsDateString()
  start_date?: Date;

  @ApiPropertyOptional({
    example: 2024,
    description: 'Filter theo năm khởi chiếu (UTC)',
  })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  year?: number;

  @ApiPropertyOptional({
    example: '2023-01-01',
    description: 'End date',
  })
  @IsOptional()
  @IsDateString()
  end_date?: Date;

  @ApiPropertyOptional({
    example: 18,
    description: 'Age condition',
  })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  age_condition?: number;

  @ApiPropertyOptional({
    example: MovieType.THREE_D_MOVIE,
    description: 'Movie type',
    enum: MovieType,
  })
  @IsOptional()
  movie_type?: MovieType;

  @ApiPropertyOptional({
    example: SubType.DUBBING,
    description: 'Sub type',
    enum: SubType,
  })
  @IsOptional()
  sub_type?: SubType;

  @ApiPropertyOptional({ example: 'Action', description: 'Search' })
  @IsOptional()
  search?: string;

  @ApiPropertyOptional({
    example: 1,
    description: 'Has showtime cinema id',
  })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  has_showtime_cinema_id?: number;
}

export class GetMovieShowtimeRequestDto {
  @ApiPropertyOptional({
    example: 1,
    description: 'Page number (>=1)',
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page: number = 1;

  @ApiPropertyOptional({
    example: 10,
    description: 'Page size (>=1)',
  })
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  @IsOptional()
  limit: number = 3;

  @ApiPropertyOptional({
    example: '2025-10-08',
    description: 'Filter by date (YYYY-MM-DD hoặc ISO).',
  })
  @Transform(({ value }) => {
    if (value === '' || value == null) return undefined;
    const d = new Date(value);
    return isNaN(d.getTime()) ? undefined : d;
  })
  @Type(() => Date)
  @IsDate()
  @IsOptional()
  date?: Date;

  @ApiPropertyOptional({ example: 2, description: 'Cinema ID' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  cinema_id?: number;

  @ApiPropertyOptional({
    example: MovieStatus.COMING,
    description: 'Movie status',
    enum: MovieStatus,
  })
  @IsOptional()
  @IsEnum(MovieStatus)
  status?: MovieStatus;

  @ApiPropertyOptional({
    example: 'avengers-endgame',
    description: 'Movie slug',
  })
  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsString()
  @IsOptional()
  movie_slug?: string;
}
