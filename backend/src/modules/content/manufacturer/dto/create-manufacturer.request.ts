import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateManufacturerRequest {
  @ApiProperty({ example: 'Action', description: 'Name of the manufacturer' })
  @IsNotEmpty()
  @IsString()
  name: string;
}
