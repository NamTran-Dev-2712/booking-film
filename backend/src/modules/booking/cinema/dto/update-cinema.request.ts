import { ApiPropertyOptional } from '@nestjs/swagger';
import { CreateCinemaRequest } from './create-cinema.request';
import { IsBoolean, IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';

export class UpdateCinemaRequest extends CreateCinemaRequest {
  @ApiPropertyOptional({ example: false, description: 'Kích hoạt rạp' })
  @IsOptional()
  @Transform(({ value }) => value === 'true')
  @IsBoolean()
  isActive?: boolean;
}
