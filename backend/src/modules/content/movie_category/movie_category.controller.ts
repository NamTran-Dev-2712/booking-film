import { Controller } from '@nestjs/common';
import { MovieCategoryService } from './movie_category.service';

@Controller('movie-category')
export class MovieCategoryController {
  constructor(private readonly movieCategoryService: MovieCategoryService) {}
}
