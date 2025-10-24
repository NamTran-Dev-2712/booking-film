import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { MovieStatus, MovieType, SubType } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { IsFile } from 'src/common/decorators/validators/is-file.validator';
import { ToNumberArray } from 'src/common/decorators/validators/to-number-array.transformer';

export class UpdateMovieRequest {
  @ApiProperty({
    example: 'Title Vietnamese',
    description: 'Title of the movie',
  })
  @IsNotEmpty()
  @IsString()
  title_vi: string;

  @ApiProperty({ example: 'Title English', description: 'Title of the movie' })
  @IsNotEmpty()
  @IsString()
  title_en: string;

  @ApiProperty({
    example: 'Description Vietnamese',
    description: 'Description of the movie',
  })
  @IsOptional()
  @IsString()
  description_vi?: string;

  @ApiProperty({
    example: 'Description English',
    description: 'Description of the movie',
  })
  @IsOptional()
  @IsString()
  description_en?: string;

  @ApiProperty({
    description: 'Thumbnail of the movie',
    example: 'avatar.jpg',
  })
  @IsFile()
  thumbnail: File;

  @ApiPropertyOptional({
    description: 'Premiere date of the movie',
    example: '2000-01-01',
  })
  @IsOptional()
  @IsDateString()
  premiere_date?: Date;

  @ApiPropertyOptional({
    description: 'Duration of the movie',
    example: 120,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  duration?: number;

  @ApiPropertyOptional({
    description: 'Country code of the movie',
    example: 'US',
  })
  @IsOptional()
  @IsString()
  country_code?: string;

  @ApiPropertyOptional({
    description: 'Country of the movie',
    example: 'United States',
  })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional({
    description: 'Age condition of the movie',
    example: 18,
  })
  @Type(() => Number)
  @IsOptional()
  @IsNumber()
  age_condition?: number;

  @ApiProperty({
    description: 'Movie type of the movie',
    example: 'Movie',
    enum: MovieType,
    enumName: 'MovieType',
  })
  @IsNotEmpty()
  @IsEnum(MovieType, { message: 'Movie type must be a valid MovieType' })
  movie_type: MovieType;

  @ApiProperty({
    description: 'Sub type of the movie',
    example: 'Movie',
    enum: SubType,
    enumName: 'SubType',
  })
  @IsNotEmpty()
  @IsEnum(SubType, { message: 'Sub type must be a valid SubType' })
  sub_type: SubType;

  @ApiPropertyOptional({
    description: 'Trailer url of the movie',
    example: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  })
  @IsOptional()
  @IsString()
  trailer_url?: string;

  @ApiPropertyOptional({
    description: 'Manufacturer id of the movie',
    example: 1,
  })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  manufacturer_id?: number;

  @ApiProperty({
    description: 'Category IDs of the movie',
    example: [1, 2, 3],
    type: [Number],
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'Movie must have at least 1 category' })
  @ToNumberArray()
  @Type(() => Number)
  category_ids: number[];

  @ApiProperty({
    description: 'Actor IDs of the movie',
    example: [5, 10],
    type: [Number],
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'Movie must have at least 1 actor' })
  @ToNumberArray()
  @Type(() => Number)
  actor_ids: number[];

  @ApiProperty({
    description: 'Director IDs of the movie',
    example: [7],
    type: [Number],
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'Movie must have at least 1 director' })
  @ToNumberArray()
  @Type(() => Number)
  director_ids: number[];

  @ApiProperty({
    description: 'Status of the movie',
    example: 'active',
    enum: MovieStatus,
    enumName: 'MovieStatus',
  })
  @IsOptional()
  @IsEnum(MovieStatus, { message: 'Status must be a valid MovieStatus' })
  status?: MovieStatus;
}
