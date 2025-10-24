import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { CategoryService } from './category.service';
import { ApiAdminAuth } from 'src/common/decorators/swagger/api-admin-auth';
import { CreateCategoryRequest } from './dto/create-category.request';
import { GetCategoryRequest } from './dto/get-category.request';
import { Public } from 'src/common/decorators/auth/public.auth';
import { UpdateCategoryRequest } from './dto/update-category.request';
import { Roles } from 'src/common/decorators/auth/roles.decorator';
import { Role } from '@prisma/client';

@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @ApiAdminAuth('Create a new category')
  @Roles(Role.ADMIN)
  @Post('/')
  async createCategory(@Body() createCategoryRequest: CreateCategoryRequest) {
    return await this.categoryService.createCategory(createCategoryRequest);
  }

  @Public()
  @Get('/')
  async getCategories(@Query() query: GetCategoryRequest) {
    return await this.categoryService.getCategories(query);
  }

  @Public()
  @Get('/statistic')
  async getCategoryStatistic() {
    return await this.categoryService.getCategoryStatistic();
  }

  @ApiAdminAuth('Update a category')
  @Roles(Role.ADMIN)
  @Put('/:id')
  async updateCategory(
    @Param('id') id: number,
    @Body() updateCategoryRequest: UpdateCategoryRequest,
  ) {
    return await this.categoryService.updateCategory(id, updateCategoryRequest);
  }

  @ApiAdminAuth('Delete a category')
  @Roles(Role.ADMIN)
  @Delete('/:id')
  async deleteCategory(@Param('id') id: number) {
    return await this.categoryService.deleteCategory(id);
  }
}
