import {
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
  IsOptional,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class UpdatePasswordRequest {
  @IsOptional()
  @IsString({ message: i18nValidationMessage('validation.string') })
  @MinLength(6, {
    message: i18nValidationMessage('validation.minLength'),
  })
  @MaxLength(20, {
    message: i18nValidationMessage('validation.maxLength'),
  })
  old_password?: string;

  @IsNotEmpty({
    message: i18nValidationMessage('password_required'),
  })
  @IsString({
    message: i18nValidationMessage('validation.string'),
  })
  @MinLength(6, {
    message: i18nValidationMessage('validation.minLength'),
  })
  @MaxLength(20, {
    message: i18nValidationMessage('validation.maxLength'),
  })
  new_password: string;
}
