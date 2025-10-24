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
import { ScheduleService } from './schedule.service';
import { ApiAdminAuth } from 'src/common/decorators/swagger/api-admin-auth';
import { CreateScheduleRequest } from './dto/create-schedule.request';
import { Roles } from 'src/common/decorators/auth/roles.decorator';
import { Role } from '@prisma/client';
import { GetUser } from 'src/common/decorators/auth/get-user.decorator';
import { PayloadJwt } from 'src/common/interfaces/payload-jwt.interface';
import { Public } from 'src/common/decorators/auth/public.auth';
import {
  GetScheduleDetailBookingRequest,
  GetScheduleQuickBookingRequest,
  GetScheduleRequest,
} from './dto/get-schedule.request';
import { UpdateScheduleRequest } from './dto/update-schedule.request';
import { request } from 'http';
import { GetDayScheduleRequest } from './dto/get-day-schedule.request';

@Controller('schedule')
export class ScheduleController {
  constructor(private readonly scheduleService: ScheduleService) {}

  @ApiAdminAuth('Create Schedule')
  @Roles(Role.MANAGER)
  @Post()
  async createSchedule(
    @Body() createScheduleRequest: CreateScheduleRequest,
    @GetUser() user: PayloadJwt,
  ) {
    await this.scheduleService.createSchedule(createScheduleRequest, user);
  }

  @Public()
  @Get()
  async getSchedule(
    @Query() getScheduleRequest: GetScheduleRequest,
    @GetUser() user: PayloadJwt,
  ) {
    return await this.scheduleService.getSchedule(getScheduleRequest, user);
  }

  @Public()
  @Get('/day-future')
  async getDayFuture(@Query() query: GetDayScheduleRequest) {
    return await this.scheduleService.getAllFutureActiveDays(query);
  }

  @Public()
  @Get('/quick-booking')
  async getScheduleQuickBooking(
    @Query() query: GetScheduleQuickBookingRequest,
  ) {
    return await this.scheduleService.getScheduleQuickBooking(query);
  }

  @Public()
  @Get(':id')
  async getScheduleById(@Param('id') id: number) {
    return await this.scheduleService.getScheduleById(id);
  }

  @Public()
  @Get('/movie-slug/:slug')
  async getDateByMovieSlug(
    @Param('slug') slug: string,
    @Query() request: GetScheduleDetailBookingRequest,
  ) {
    return await this.scheduleService.getScheduleByMovieSlug(slug, request);
  }

  @ApiAdminAuth('Delete Schedule')
  @Roles(Role.MANAGER)
  @Delete(':id')
  async deleteSchedule(@Param('id') id: number, @GetUser() user: PayloadJwt) {
    await this.scheduleService.deleteSchedule(id, user);
  }

  @ApiAdminAuth('Active Schedule')
  @Roles(Role.MANAGER)
  @Put(':id/active')
  async activeSchedule(@Param('id') id: number, @GetUser() user: PayloadJwt) {
    await this.scheduleService.activeSchedule(id, user);
  }

  @ApiAdminAuth('Update Schedule')
  @Roles(Role.MANAGER)
  @Put(':id')
  async updateSchedule(
    @Param('id') id: number,
    @Body() updateScheduleRequest: UpdateScheduleRequest,
    @GetUser() user: PayloadJwt,
  ) {
    await this.scheduleService.updateSchedule(id, updateScheduleRequest, user);
  }
}
