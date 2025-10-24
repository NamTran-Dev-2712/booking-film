import { Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { LIMIT_DEFAULT } from 'src/common/utils/constants/filter.constant';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { MovieStatus, MovieType, SubType } from '@prisma/client';
import { Sex } from 'src/auth/dto/register.request';
import { Status } from 'src/common/utils/constants/status.constant';
import { Role } from 'src/common/utils/constants/role.constant';

export class GetUserRequest {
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
    example: Sex.MALE,
    description: 'Sex user',
    enum: Sex,
  })
  @IsOptional()
  @IsEnum(Sex)
  sex?: Sex;

  @ApiPropertyOptional({
    example: 10,
    description: 'Min age',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  min_age?: number;

  @ApiPropertyOptional({
    example: 10,
    description: 'Max age',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  max_age?: number;

  @ApiPropertyOptional({
    example: Status.ACTIVE,
    description: 'User status',
    enum: Status,
  })
  @IsOptional()
  status?: Status;

  @ApiPropertyOptional({
    example: Role.USER,
    description: 'Role user',
    enum: Role,
  })
  @IsOptional()
  role?: Role;

  @ApiPropertyOptional({ example: 'Action', description: 'Search' })
  @IsOptional()
  search?: string;
}
