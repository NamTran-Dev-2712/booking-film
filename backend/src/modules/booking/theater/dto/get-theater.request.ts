import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional } from 'class-validator';
import {
  LIMIT_DEFAULT,
  SortField,
} from 'src/common/utils/constants/filter.constant';

export class GetTheaterRequest {
  @ApiPropertyOptional({ example: 1, description: 'Page' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  page: number = 1;

  @ApiPropertyOptional({ example: 10, description: 'Limit' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  limit: number = LIMIT_DEFAULT;

  @ApiPropertyOptional({ example: 'Cineplex', description: 'Search' })
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({
    example: SortField.NEWEST,
    description: 'Sort field',
    enum: SortField,
  })
  @IsEnum(SortField)
  @IsOptional()
  sort?: SortField = SortField.NEWEST;
}
