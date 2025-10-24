import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsPhoneNumber,
  IsString,
  IsUrl,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { IsFile } from 'src/common/decorators/validators/is-file.validator';
import { IsName } from 'src/common/decorators/validators/is-name.validator';
import { Role } from 'src/common/utils/constants/role.constant';

export enum Sex {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
}

export class RegisterRequest {
  @ApiProperty({ example: 'Trần Nam', description: 'Full name of the user' })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.full_name_required'),
  })
  @IsString({ message: i18nValidationMessage('validation.full_name_invalid') })
  @IsName({ message: i18nValidationMessage('validation.full_name_invalid') })
  full_name: string;

  @ApiProperty({
    example: '0987654321',
    description: 'Phone number of the user',
  })
  @IsNotEmpty({ message: i18nValidationMessage('validation.phone_required') })
  @IsString({ message: i18nValidationMessage('validation.phone_invalid') })
  @IsPhoneNumber('VN', {
    message: i18nValidationMessage('validation.phone_invalid'),
  })
  phone: string;

  @ApiProperty({
    example: 'example@gmail.com',
    description: 'Email of the user',
  })
  @IsNotEmpty({ message: i18nValidationMessage('validation.email_required') })
  @IsEmail({}, { message: i18nValidationMessage('validation.email_invalid') })
  email: string;

  @ApiProperty({ example: 'password', description: 'Password of the user' })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.password_required'),
  })
  @IsString({ message: i18nValidationMessage('validation.validation_failed') })
  password: string;

  @ApiProperty({
    example: '2000-01-01',
    description: 'Birthday of the user (YYYY-MM-DD)',
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.birthday_required'),
  })
  @IsDateString(
    {},
    { message: i18nValidationMessage('validation.birthday_invalid') },
  )
  birthday: string;

  @ApiProperty({ example: 'MALE', description: 'Sex of the user', enum: Sex })
  @IsNotEmpty({ message: i18nValidationMessage('validation.sex_required') })
  @IsEnum(Sex, { message: i18nValidationMessage('validation.sex_invalid') })
  sex: Sex;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Avatar of the user',
  })
  @IsOptional()
  @IsFile({ message: i18nValidationMessage('validation.avatar_invalid') })
  avatar?: File;

  @ApiPropertyOptional({
    enum: Role,
    example: 'USER',
    description: 'Role of the user',
  })
  @IsOptional()
  @IsEnum(Role, { message: i18nValidationMessage('validation.role_invalid') })
  role?: Role;
}

export class RegisterGoogleRequest {
  @ApiProperty({ example: 'Trần Nam', description: 'Full name of the user' })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.full_name_required'),
  })
  @IsString({ message: i18nValidationMessage('validation.full_name_invalid') })
  full_name: string;

  @ApiProperty({
    example: 'example@gmail.com',
    description: 'Email of the user',
  })
  @IsNotEmpty({ message: i18nValidationMessage('validation.email_required') })
  @IsEmail({}, { message: i18nValidationMessage('validation.email_invalid') })
  email: string;

  @ApiPropertyOptional({
    example: 'https://example.com/avatar.jpg',
    description: 'Avatar URL returned from Google',
  })
  @IsOptional()
  @IsUrl({}, { message: i18nValidationMessage('validation.avatar_invalid') })
  avatarUrl?: string;
}
