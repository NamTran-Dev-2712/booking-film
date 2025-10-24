import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { MovieService } from './movie.service';
import { ApiAdminAuth } from 'src/common/decorators/swagger/api-admin-auth';
import { CreateMovieRequest } from './dto/create-movie.request';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  GetMovieRequest,
  GetMovieShowtimeRequestDto,
} from './dto/get-movie.request';
import { Public } from 'src/common/decorators/auth/public.auth';
import { UpdateMovieRequest } from './dto/update-movie.request';
import { Roles } from 'src/common/decorators/auth/roles.decorator';
import { Role } from '@prisma/client';

@Controller('movie')
export class MovieController {
  constructor(private readonly movieService: MovieService) {}

  @ApiAdminAuth('Create Movie')
  @Roles(Role.ADMIN)
  @Post('/')
  @UseInterceptors(FileInterceptor('thumbnail'))
  async createMovie(
    @Body() createMovieRequest: CreateMovieRequest,
    @UploadedFile() thumbnail: File,
  ) {
    if (!thumbnail) {
      throw new BadRequestException('Thumbnail is required');
    }

    if (createMovieRequest.title_vi === createMovieRequest.title_en) {
      throw new BadRequestException('Title VI and Title EN must be different');
    }

    return await this.movieService.createMovie(createMovieRequest, thumbnail);
  }

  @Public()
  @Get('/')
  async getMovies(@Query() query: GetMovieRequest) {
    return await this.movieService.getMovies(query);
  }

  @Public()
  @Get('/filter')
  async getFilter() {
    return await this.movieService.getMovieFilter();
  }

  @Public()
  @Get('/showtime')
  async getShowtime(@Query() query: GetMovieShowtimeRequestDto) {
    return await this.movieService.getMovieShowtime(query);
  }

  @Public()
  @Get('/participant/:slug')
  async getMoviesByParticipant(@Param('slug') slug: string) {
    return await this.movieService.getMoviesByParticipant(slug);
  }

  @Public()
  @Get('/statistic')
  async getMovieStatistic() {
    return await this.movieService.getMovieStatistic();
  }

  @Public()
  @Get('/slug/:slug')
  async getMovieBySlug(@Param('slug') slug: string) {
    return await this.movieService.getMovieBySlug(slug);
  }

  @Public()
  @Get('/:id')
  async getMovieDetail(@Param('id') id: number) {
    return await this.movieService.getMovieDetail(id);
  }

  @ApiAdminAuth('Update Movie')
  @Put('/:id')
  @Roles(Role.ADMIN)
  @UseInterceptors(FileInterceptor('thumbnail'))
  async updateMovie(
    @Param('id') id: number,
    @Body() updateMovieRequest: UpdateMovieRequest,
    @UploadedFile() thumbnail: File,
  ) {
    return await this.movieService.updateMovie(
      id,
      updateMovieRequest,
      thumbnail,
    );
  }

  @ApiAdminAuth('Delete Movie')
  @Delete('/:id')
  @Roles(Role.ADMIN)
  async deleteMovie(@Param('id') id: number) {
    return await this.movieService.deleteMovie(id);
  }
}
