import { Module } from '@nestjs/common';
import { MovieCategoryService } from './movie_category.service';
import { MovieCategoryController } from './movie_category.controller';
import { PrismaService } from 'src/common/services/database';

@Module({
  controllers: [MovieCategoryController],
  providers: [MovieCategoryService, PrismaService],
  exports: [MovieCategoryService],
})
export class MovieCategoryModule {}
