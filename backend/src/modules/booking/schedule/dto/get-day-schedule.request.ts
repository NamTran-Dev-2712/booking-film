import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString } from 'class-validator';

export class GetDayScheduleRequest {
  @ApiPropertyOptional({ example: 1, description: 'cinema_id' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  cinema_id?: number;

  @ApiPropertyOptional({ example: 10, description: 'movieSlug' })
  @IsOptional()
  @IsString()
  movie_slug?: string;
}
