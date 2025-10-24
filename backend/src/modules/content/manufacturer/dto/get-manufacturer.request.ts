import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional } from 'class-validator';
import {
  LIMIT_DEFAULT,
  SortField,
} from 'src/common/utils/constants/filter.constant';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class GetManufacturerRequest {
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

  @ApiPropertyOptional({ example: 'Action', description: 'Search' })
  @IsOptional()
  search?: string;

  @ApiPropertyOptional({
    example: SortField.NEWEST,
    description: 'Sort field',
    enum: SortField,
  })
  @IsEnum(SortField)
  @IsOptional()
  sort?: SortField = SortField.NEWEST;
}
