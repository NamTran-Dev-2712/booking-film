import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional } from 'class-validator';
import {
  LIMIT_DEFAULT,
  SortField,
} from 'src/common/utils/constants/filter.constant';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ParticipantType } from '@prisma/client';

export class GetParticipantRequest {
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

  @ApiPropertyOptional({ example: 10, description: 'Min height' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  min_height: number;

  @ApiPropertyOptional({ example: 10, description: 'Max height' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  max_height: number;

  @ApiPropertyOptional({ example: 10, description: 'Min age' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  min_age: number;

  @ApiPropertyOptional({ example: 10, description: 'Max age' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  max_age: number;

  @ApiPropertyOptional({ example: 'USA', description: 'Country' })
  @IsOptional()
  country_code?: string;

  @ApiPropertyOptional({ example: 'Name or bio', description: 'Search' })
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

  @ApiPropertyOptional({
    example: ParticipantType.DIRECTOR,
    description: 'Participant type',
    enum: ParticipantType,
  })
  @IsEnum(ParticipantType)
  @IsOptional()
  type?: ParticipantType;
}

export class GetParticipantStatisticRequest {
  @ApiPropertyOptional({
    example: ParticipantType.DIRECTOR,
    description: 'Participant type',
    enum: ParticipantType,
  })
  @IsEnum(ParticipantType)
  @IsOptional()
  type?: ParticipantType;
}
