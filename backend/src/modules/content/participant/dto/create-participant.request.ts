import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ParticipantType } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsString,
  IsDateString,
  IsNumber,
  IsOptional,
  IsEnum,
} from 'class-validator';
import { IsFile } from 'src/common/decorators/validators/is-file.validator';

export class CreateParticipantRequest {
  @ApiProperty({
    description: 'Participant name',
    example: 'John Doe',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiPropertyOptional({
    description: 'Participant birthday',
    example: '2000-01-01',
  })
  @IsOptional()
  @IsDateString()
  birthday?: Date;

  @ApiPropertyOptional({
    description: 'Participant height',
    example: 180,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  height?: number;

  @ApiPropertyOptional({
    description: 'Participant country code',
    example: 'US',
  })
  @IsOptional()
  @IsString()
  country_code?: string;

  @ApiPropertyOptional({
    description: 'Participant country',
    example: 'United States',
  })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional({
    description: 'Participant avatar',
    example: 'avatar.jpg',
  })
  @IsOptional()
  @IsFile()
  avatar?: File;

  @ApiPropertyOptional({
    description: 'Participant biography',
    example: 'John Doe is a great person',
  })
  @IsOptional()
  @IsString()
  biography?: string;

  @ApiProperty({
    description: 'Participant type',
    example: 'ACTOR',
    enum: ParticipantType,
    enumName: 'ParticipantType',
  })
  @IsNotEmpty()
  @IsEnum(ParticipantType, { message: 'Type must be a valid ParticipantType' })
  type: ParticipantType;
}
