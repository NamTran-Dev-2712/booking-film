import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, Min, IsDateString } from 'class-validator';

export class CreateScheduleRequest {
  @ApiProperty({ example: 1, description: 'Theater ID' })
  @IsInt({ message: 'theater_id must be an integer' })
  @Min(1, { message: 'theater_id must be greater than 0' })
  @Type(() => Number)
  theater_id: number;

  @ApiProperty({ example: 5, description: 'Movie ID' })
  @IsInt({ message: 'movie_id must be an integer' })
  @Min(1, { message: 'movie_id must be greater than 0' })
  @Type(() => Number)
  movie_id: number;

  @ApiProperty({
    example: '2025-09-07T14:30:00.000Z',
    description: 'Schedule datetime in ISO 8601 format',
    type: String,
    format: 'date-time',
  })
  @IsDateString({}, { message: 'datetime must be a valid ISO 8601 string' })
  datetime: string;
}
