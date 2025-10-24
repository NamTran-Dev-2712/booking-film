import { ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { Sex } from '@prisma/client';
import {
  IsEnum,
  IsOptional,
  IsString,
  IsDateString,
  IsPhoneNumber,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { RegisterRequest } from 'src/auth/dto/register.request';
import { Status } from 'src/common/utils/constants/status.constant';

export interface UpdateAvatar {
  userId: number;
  avatarUrl: string;
}

export class UpdateUserRequest extends PartialType(
  OmitType(RegisterRequest, ['email', 'password', 'phone', 'birthday', 'sex']),
) {
  @ApiPropertyOptional({
    example: '2000-01-01',
    description: 'Birthday of the user (YYYY-MM-DD)',
  })
  @IsOptional()
  @IsDateString(
    {},
    { message: i18nValidationMessage('validation.birthday_invalid') },
  )
  birthday?: string;

  @ApiPropertyOptional({
    example: '0987654321',
    description: 'Phone number of the user',
  })
  @IsOptional()
  @IsPhoneNumber('VN', {
    message: i18nValidationMessage('validation.phone_invalid'),
  })
  phone?: string;

  @ApiPropertyOptional({
    example: 'MALE',
    description: 'Sex of the user',
    enum: Sex,
  })
  @IsOptional()
  @IsEnum(Sex, { message: i18nValidationMessage('validation.sex_invalid') })
  sex?: Sex;

  @ApiPropertyOptional({
    example: 'ACTIVE',
    description: 'Status of the user',
    enum: Status,
  })
  @IsOptional()
  @IsEnum(Status, {
    message: i18nValidationMessage('validation.status_invalid'),
  })
  status?: Status;

  @ApiPropertyOptional({
    example: 'John Doe',
    description: 'Full name of the user',
  })
  @IsOptional()
  @IsString({ message: i18nValidationMessage('validation.full_name_invalid') })
  full_name?: string;
}
