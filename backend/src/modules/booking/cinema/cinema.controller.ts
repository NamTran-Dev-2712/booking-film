import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { CinemaService } from './cinema.service';
import {
  ApiBadRequestResponse,
  ApiConsumes,
  ApiOkResponse,
  ApiOperation,
} from '@nestjs/swagger';
import {
  GetCinemaRequest,
  GetCinemaScheduleRequest,
} from './dto/get-cinema.request';
import { ApiAdminAuth } from 'src/common/decorators/swagger/api-admin-auth';
import { FileInterceptor } from '@nestjs/platform-express';
import { UpdateCinemaRequest } from './dto/update-cinema.request';
import { CreateCinemaRequest } from './dto/create-cinema.request';
import { Public } from 'src/common/decorators/auth/public.auth';
import { Roles } from 'src/common/decorators/auth/roles.decorator';
import { Role } from '@prisma/client';

@Controller('cinema')
export class CinemaController {
  constructor(private readonly cinemaService: CinemaService) {}

  @ApiOperation({ summary: 'Get list cinema' })
  @ApiOkResponse({ description: 'Get success' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @Get('/')
  @Public()
  async getCinema(@Query() query: GetCinemaRequest) {
    return await this.cinemaService.getCinema(query);
  }

  @ApiOperation({ summary: 'Get cinema with schedule' })
  @ApiOkResponse({ description: 'Get success' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @Get('/showtime/:slug')
  @Public()
  async getCinemaWithSchedule(
    @Param('slug') slug: string,
    @Query() request: GetCinemaScheduleRequest,
  ) {
    return await this.cinemaService.getCinemaWithSchedule(slug, request);
  }

  @ApiOperation({ summary: 'Get statistic cinema ' })
  @ApiOkResponse({ description: 'Get success' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @Get('/statistic')
  async getCinemaStatistic() {
    return await this.cinemaService.getCinemaStatistic();
  }

  @ApiOperation({ summary: 'Get province cinema ' })
  @ApiOkResponse({ description: 'Get success' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @Public()
  @Get('/province')
  async getCinemaProvince() {
    return await this.cinemaService.getCinemaProvince();
  }

  @ApiOperation({ summary: 'Get cinema by id' })
  @ApiOkResponse({ description: 'Get success' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @Get('/:id')
  @Public()
  async getCinemaById(@Param('id', ParseIntPipe) id: number) {
    return await this.cinemaService.getCinemaById(id);
  }

  @Get('slug/:slug')
  @Public()
  getBySlug(@Param('slug') slug: string) {
    return this.cinemaService.getCinemaBySlug(slug);
  }

  @ApiAdminAuth('Update Cinema')
  @Put('/:id')
  @Roles(Role.ADMIN)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image'))
  async updateCinema(
    @Param('id', ParseIntPipe) id: number,
    @Body() query: UpdateCinemaRequest,
    @UploadedFile() image: File,
  ) {
    return await this.cinemaService.updateCinema(id, query, image);
  }

  @ApiAdminAuth('Create Cinema')
  @Post('/')
  @Roles(Role.ADMIN)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image'))
  async createCinema(
    @Body() query: CreateCinemaRequest,
    @UploadedFile() image: File,
  ) {
    if (!image) {
      throw new BadRequestException('Image is required');
    }
    return await this.cinemaService.createCinema(query, image);
  }
}
