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
import { TheaterService } from './theater.service';
import { Roles } from 'src/common/decorators/auth/roles.decorator';
import { Role } from '@prisma/client';
import { ApiAdminAuth } from 'src/common/decorators/swagger/api-admin-auth';
import { CreateTheaterRequest } from './dto/create-theater.request';
import { PayloadJwt } from 'src/common/interfaces/payload-jwt.interface';
import { GetUser } from 'src/common/decorators/auth/get-user.decorator';
import { Public } from 'src/common/decorators/auth/public.auth';
import { GetTheaterRequest } from './dto/get-theater.request';
import { UpdateTheaterRequest } from './dto/update-theater.request';

@Controller('theater')
export class TheaterController {
  constructor(private readonly theaterService: TheaterService) {}

  @ApiAdminAuth('Update Cinema')
  @Post()
  @Roles(Role.MANAGER)
  async createTheater(
    @Body() createTheaterRequest: CreateTheaterRequest,
    @GetUser() user: PayloadJwt,
  ) {
    return this.theaterService.createTheater(createTheaterRequest, user);
  }

  @Public()
  @Get('/')
  async getTheaters(
    @Query() query: GetTheaterRequest,
    @GetUser() user: PayloadJwt,
  ) {
    return await this.theaterService.getTheaters(query, user);
  }

  @Public()
  @Get('schedule/:id')
  async getDetailTheaterByScheduleId(@Param('id') id: number) {
    return await this.theaterService.getDetailTheaterByScheduleId(id);
  }

  @Public()
  @Get(':id')
  async getDetailTheater(@Param('id') id: number, @GetUser() user: PayloadJwt) {
    return await this.theaterService.getDetailTheater(id, user);
  }

  @ApiAdminAuth('Delete Theater')
  @Delete(':id')
  @Roles(Role.MANAGER)
  async deleteTheater(@Param('id') id: number, @GetUser() user: PayloadJwt) {
    return await this.theaterService.deleteTheater(id, user);
  }

  @ApiAdminAuth('Update Theater')
  @Put(':id')
  @Roles(Role.MANAGER)
  async updateTheater(
    @Param('id') id: number,
    @Body() updateTheaterRequest: UpdateTheaterRequest,
    @GetUser() user: PayloadJwt,
  ) {
    return await this.theaterService.updateTheater(
      id,
      updateTheaterRequest,
      user,
    );
  }
}
