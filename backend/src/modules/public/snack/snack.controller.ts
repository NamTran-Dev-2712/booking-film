import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { SnackService } from './snack.service';
import {
  ApiBadRequestResponse,
  ApiConsumes,
  ApiOkResponse,
  ApiOperation,
} from '@nestjs/swagger';
import { Roles } from 'src/common/decorators/auth/roles.decorator';
import { GetSnackRequest } from './dto/get-snack.request';
import { UpdateSnackRequest } from './dto/update-snack.request';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateSnackRequest } from './dto/create-snack.request';
import { ApiAdminAuth } from 'src/common/decorators/swagger/api-admin-auth';
import { Public } from 'src/common/decorators/auth/public.auth';
import { Role } from '@prisma/client';
import { GetUser } from 'src/common/decorators/auth/get-user.decorator';
import { PayloadJwt } from 'src/common/interfaces/payload-jwt.interface';
import { SnackCinemaService } from '../snack_cinema/snack_cinema.service';
import { UpdateSnackCinemaRequest } from '../snack_cinema/dto/update-status.request';

@Controller('snack')
export class SnackController {
  constructor(
    private readonly snackService: SnackService,
    private readonly snackCinemaService: SnackCinemaService,
  ) {}

  @ApiOperation({ summary: 'Get list snack' })
  @ApiOkResponse({ description: 'Get success' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @Public()
  @Get('/')
  async getSnack(@Query() query: GetSnackRequest, @GetUser() user: PayloadJwt) {
    return await this.snackService.getSnacks(query);
  }

  @ApiOperation({ summary: 'Get list snack' })
  @ApiOkResponse({ description: 'Get success' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @Public()
  @Get('/cinema/')
  async getSnackByCinemaId(
    @Query() query: GetSnackRequest,
    @GetUser() user: PayloadJwt,
  ) {
    return await this.snackService.getSnacksByCinemaId(query, user);
  }

  @ApiOperation({ summary: 'Get statistic snack ' })
  @ApiOkResponse({ description: 'Get success' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @Public()
  @Get('/statistic')
  async getSnackStatistic() {
    return await this.snackService.getSnackStatistic();
  }

  @ApiOperation({ summary: 'Get snack by id' })
  @ApiOkResponse({ description: 'Get success' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @Public()
  @Get('/:id')
  async getSnackById(@Param('id', ParseIntPipe) id: number) {
    return await this.snackService.getSnackById(id);
  }

  // ADMIN
  @ApiAdminAuth('Update Snack')
  @Put('/:id')
  @Roles(Role.ADMIN)
  @UseInterceptors(FileInterceptor('thumbnail'))
  @ApiConsumes('multipart/form-data')
  async updateSnack(
    @Param('id', ParseIntPipe) id: number,
    @Body() query: UpdateSnackRequest,
    @UploadedFile() thumbnail: File | undefined,
  ) {
    return await this.snackService.updateSnack(id, query, thumbnail);
  }

  @ApiAdminAuth('Create Snack')
  @Post('/')
  @Roles(Role.ADMIN)
  @UseInterceptors(FileInterceptor('thumbnail'))
  @ApiConsumes('multipart/form-data')
  async createSnack(
    @Body() query: CreateSnackRequest,
    @UploadedFile() thumbnail: File,
  ) {
    if (!thumbnail) {
      throw new BadRequestException('Thumbnail is required');
    }
    return await this.snackService.createSnack(query, thumbnail);
  }

  @ApiAdminAuth('Delete Snack')
  @Delete('/:id')
  @Roles(Role.ADMIN)
  async deleteSnack(@Param('id', ParseIntPipe) id: number) {
    return await this.snackService.deleteSnack(id);
  }

  //MANAGER
  @Put('/cinema/:id')
  @Roles(Role.MANAGER)
  async updateStatusSnackManager(
    @Param('id', ParseIntPipe) id: number,
    @Body() query: UpdateSnackCinemaRequest,
    @GetUser() user: PayloadJwt,
  ) {
    return await this.snackCinemaService.updateStatus(id, query, user);
  }
}
