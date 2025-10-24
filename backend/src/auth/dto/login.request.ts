import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty } from 'class-validator';

export class LoginRequest {
  @ApiProperty({
    example: 'example@gmail.com',
    description: 'Email of the user',
  })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'password', description: 'Password of the user' })
  @IsNotEmpty()
  password: string;
}
