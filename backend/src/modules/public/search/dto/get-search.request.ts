import { IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class GetSearchRequest {
  @ApiPropertyOptional({ example: 'Popcorn', description: 'Search keyword' })
  @IsOptional()
  search?: string;
}
