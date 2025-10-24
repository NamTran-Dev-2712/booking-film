import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsNotIn, IsOptional } from 'class-validator';
import { LIMIT_DEFAULT } from 'src/common/utils/constants/filter.constant';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PopcornDrinkType, SnackStatus } from '@prisma/client';

export enum SnackOrderBy {
  LATEST = 'latest',
  OLDEST = 'oldest',
  PRICE_ASC = 'price_asc',
  PRICE_DESC = 'price_desc',
}

export class GetSnackRequest {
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

  @ApiPropertyOptional({ example: 10000, description: 'Min price' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  min_price?: number;

  @ApiPropertyOptional({ example: 50000, description: 'Max price' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  max_price?: number;

  @ApiPropertyOptional({ example: 'Popcorn', description: 'Search keyword' })
  @IsOptional()
  search?: string;

  @ApiPropertyOptional({ example: 1, description: 'Cinema Id' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  cinemaId?: number;

  @ApiPropertyOptional({
    example: PopcornDrinkType.POPCORN,
    description: 'PopcornDrinkType field',
    enum: PopcornDrinkType,
  })
  @IsEnum(PopcornDrinkType)
  @IsOptional()
  type?: PopcornDrinkType;

  @ApiPropertyOptional({
    example: SnackOrderBy.LATEST,
    description: 'Order snacks',
    enum: SnackOrderBy,
  })
  @IsEnum(SnackOrderBy)
  @IsOptional()
  orderBy: SnackOrderBy = SnackOrderBy.LATEST;

  @ApiPropertyOptional({
    example: SnackStatus.ACTIVE,
    description: 'Order snacks',
    enum: [SnackStatus.ACTIVE, SnackStatus.INACTIVE], // show only allowed values
  })
  @IsOptional()
  @IsEnum(SnackStatus)
  @IsNotIn([SnackStatus.DELETED], { message: 'status cannot be DELETED' })
  status?: SnackStatus;
}
