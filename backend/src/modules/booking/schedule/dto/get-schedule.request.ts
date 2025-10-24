import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDate, IsEnum, IsInt, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { LIMIT_DEFAULT } from 'src/common/utils/constants/filter.constant';
import { ScheduleStatus } from '@prisma/client';

export class GetScheduleDetailBookingRequest {
  @ApiPropertyOptional({ example: 10, description: 'Limit' })
  @IsOptional()
  @IsString()
  province?: string;
}

export class GetScheduleQuickBookingRequest {
  @ApiPropertyOptional({ example: 10, description: 'Movie slug' })
  @IsOptional()
  @IsString()
  movie_slug: string;

  @ApiPropertyOptional({ example: 1, description: 'Cinema ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  cinema_id?: number;

  @ApiPropertyOptional({ example: 10, description: 'Day' })
  @IsOptional()
  @IsString()
  date?: string;
}

export class GetScheduleRequest {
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

  @ApiPropertyOptional({ example: 1, description: 'Theater ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  theater_id?: number;

  @ApiPropertyOptional({ example: '2023-01-01', description: 'Start Date' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  start_date?: Date;

  @ApiPropertyOptional({ example: '2023-01-01', description: 'End Date' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  end_date?: Date;

  @ApiPropertyOptional({
    example: ScheduleStatus.ACTIVE,
    description: 'Status',
  })
  @IsOptional()
  @IsEnum(ScheduleStatus)
  status?: ScheduleStatus;
}
