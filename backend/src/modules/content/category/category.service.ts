import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/common/services/database';
import { CreateCategoryRequest } from './dto/create-category.request';
import { generateSlugWithoutId } from 'src/common/helpers/generate-slug';
import { GetCategoryRequest } from './dto/get-category.request';
import { Prisma } from '@prisma/client';
import { SortField } from 'src/common/utils/constants/filter.constant';
import {
  CategoryResponse,
  GetCategoryResponse,
  GetCategoryStatisticResponse,
} from './dto/get-category.response';
import { UpdateCategoryRequest } from './dto/update-category.request';

@Injectable()
export class CategoryService {
  constructor(private readonly prismaService: PrismaService) {}

  // create category
  async createCategory(createCategoryRequest: CreateCategoryRequest) {
    // check if category exists
    const isCategoryExists = await this.isCategoryExists(
      createCategoryRequest.name_vi,
      createCategoryRequest.name_en,
    );
    if (isCategoryExists) {
      throw new HttpException(
        'Category already exists',
        HttpStatus.BAD_REQUEST,
      );
    }

    // check name vi and en
    if (createCategoryRequest.name_vi === createCategoryRequest.name_en) {
      throw new HttpException(
        'Name vi and en must be different',
        HttpStatus.BAD_REQUEST,
      );
    }

    const slugVi = await generateSlugWithoutId(createCategoryRequest.name_vi);
    const slugEn = await generateSlugWithoutId(createCategoryRequest.name_en);

    const isSlugExists = await this.isSlugExists(slugVi, slugEn);

    if (isSlugExists) {
      throw new HttpException(
        'Category already exists',
        HttpStatus.BAD_REQUEST,
      );
    }

    return await this.prismaService.category.create({
      data: {
        nameVi: createCategoryRequest.name_vi,
        nameEn: createCategoryRequest.name_en,
        slugVi: slugVi,
        slugEn: slugEn,
      },
    });
  }

  //   get categories
  async getCategories(query: GetCategoryRequest) {
    const { limit, page, search, sort } = query;

    const codition: Prisma.CategoryWhereInput = {
      isDeleted: false,
      ...(search
        ? {
            OR: [
              { nameVi: { contains: search, mode: 'insensitive' } },
              { nameEn: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [categories, total] = await Promise.all([
      this.prismaService.category.findMany({
        // search
        where: {
          ...codition,
        },

        // sort
        orderBy: {
          ...(!sort || sort === SortField.ALL
            ? {
                id: 'asc',
              }
            : { createdAt: sort === SortField.NEWEST ? 'desc' : 'asc' }),
        },

        // pagination
        skip: (page - 1) * limit,
        take: limit,

        // get fields
        select: {
          id: true,
          nameVi: true,
          nameEn: true,
          createdAt: true,
          updatedAt: true,
        },
      }),

      // count
      this.prismaService.category.count({
        where: {
          ...codition,
        },
      }),
    ]);

    const categoriesResponse: CategoryResponse[] = categories.map(
      (category) => ({
        id: category.id,
        name_vi: category.nameVi,
        name_en: category.nameEn,
        created_at: category.createdAt,
        updated_at: category.updatedAt,
      }),
    );

    const response: GetCategoryResponse = {
      categories: categoriesResponse,
      total,
      page,
      limit,
    };

    return response;
  }

  //   get category statistic
  async getCategoryStatistic() {
    const [totalCategory, increaseCategoryInMonth] = await Promise.all([
      this.prismaService.category.count({
        where: {
          isDeleted: false,
        },
      }),
      this.prismaService.category.count({
        where: {
          isDeleted: false,
          createdAt: {
            gte: new Date(new Date().setMonth(new Date().getMonth() - 1)),
          },
        },
      }),
    ]);

    const response: GetCategoryStatisticResponse = {
      total_category: totalCategory,
      increase_in_month: increaseCategoryInMonth,
      total_movie: 10,
    };

    return response;
  }

  //   update category
  async updateCategory(
    id: number,
    updateCategoryRequest: UpdateCategoryRequest,
  ) {
    // check if category exists
    const isCategoryExists = await this.isCategoryExists(
      updateCategoryRequest.name_vi,
      updateCategoryRequest.name_en,
      id,
    );
    if (isCategoryExists) {
      throw new HttpException(
        'Category already exists',
        HttpStatus.BAD_REQUEST,
      );
    }

    // generate slug
    const slugVi = await generateSlugWithoutId(updateCategoryRequest.name_vi);
    const slugEn = await generateSlugWithoutId(updateCategoryRequest.name_en);

    const isSlugExists = await this.isSlugExists(slugVi, slugEn, id);

    if (isSlugExists) {
      throw new HttpException(
        'Category already exists',
        HttpStatus.BAD_REQUEST,
      );
    }

    return await this.prismaService.category.update({
      where: {
        id: id,
      },
      data: {
        nameVi: updateCategoryRequest.name_vi,
        nameEn: updateCategoryRequest.name_en,
        slugVi: slugVi,
        slugEn: slugEn,
      },
    });
  }

  //   delete category
  async deleteCategory(id: number) {
    return await this.prismaService.category.update({
      where: {
        id: id,
      },
      data: {
        slugVi: 'deleted-' + id,
        slugEn: 'deleted-' + id,
        isDeleted: true,
      },
    });
  }

  //   check if category exists
  async isCategoryExists(nameVi: string, nameEn: string, id?: number) {
    return (
      (await this.prismaService.category.findFirst({
        where: {
          nameVi: nameVi,
          nameEn: nameEn,
          ...(id && { id: { not: id } }),
        },
        select: {
          id: true,
        },
      })) !== null
    );
  }

  // check slug vi and slug en exists
  async isSlugExists(slugVi: string, slugEn: string, id?: number) {
    return (
      (await this.prismaService.category.findFirst({
        where: {
          slugVi: slugVi,
          slugEn: slugEn,
          ...(id && { id: { not: id } }),
          isDeleted: false,
        },
        select: {
          id: true,
        },
      })) !== null
    );
  }
}
