import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/common/services/database';

@Injectable()
export class MovieCategoryService {
  constructor(private readonly prismaService: PrismaService) {}

  async createCategoryOfMovie(movieId: number, categoryIds: number[]) {
    await this.prismaService.movieCategory.createMany({
      data: categoryIds.map((categoryId) => {
        return {
          movieId,
          categoryId,
        };
      }),
    });
  }

  async deleteCategoryOfMovie(movieId: number) {
    await this.prismaService.movieCategory.deleteMany({
      where: {
        movieId,
      },
    });
  }
}
