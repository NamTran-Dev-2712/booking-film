import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateCategoryRequest {
  @ApiProperty({ example: 'Action Vi', description: 'Name of the category' })
  @IsNotEmpty()
  @IsString()
  name_vi: string;

  @ApiProperty({ example: 'Action En', description: 'Name of the category' })
  @IsNotEmpty()
  @IsString()
  name_en: string;
}
