import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty } from 'class-validator';

export class ForgotPasswordRequest {
  @ApiProperty({
    example: 'example@example.com',
    description: 'Email of the user',
  })
  @IsEmail()
  email: string;
}
export class ResetPasswordRequest {
  @ApiProperty({
    example: 'tokennnnn',
    description: 'Reset token of the user',
  })
  @IsNotEmpty()
  resetToken: string;

  @ApiProperty({ example: 'password', description: 'Password of the user' })
  @IsNotEmpty()
  password: string;
}
