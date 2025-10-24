import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateManufacturerRequest {
  @ApiProperty({ example: 'Action', description: 'Name' })
  @IsString()
  @IsNotEmpty()
  name: string;
}
