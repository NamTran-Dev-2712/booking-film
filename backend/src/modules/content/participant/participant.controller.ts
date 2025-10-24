import {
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
import { ParticipantService } from './participant.service';
import { ApiAdminAuth } from 'src/common/decorators/swagger/api-admin-auth';
import { CreateParticipantRequest } from './dto/create-participant.request';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  GetParticipantRequest,
  GetParticipantStatisticRequest,
} from './dto/get-participant.request';
import { Public } from 'src/common/decorators/auth/public.auth';
import { UpdateParticipantRequest } from './dto/update-participant.request';
import { Roles } from 'src/common/decorators/auth/roles.decorator';
import { Role } from '@prisma/client';

@Controller('participant')
export class ParticipantController {
  constructor(private readonly participantService: ParticipantService) {}

  @ApiAdminAuth('Create Participant')
  @Post('/')
  @Roles(Role.ADMIN)
  @UseInterceptors(FileInterceptor('avatar'))
  async createParticipant(
    @Body() createParticipantRequest: CreateParticipantRequest,
    @UploadedFile() avatar: File,
  ) {
    return await this.participantService.createParticipant(
      createParticipantRequest,
      avatar,
    );
  }

  @Public()
  @Get('/')
  async getParticipants(@Query() getParticipantRequest: GetParticipantRequest) {
    return await this.participantService.getParticipants(getParticipantRequest);
  }

  @Public()
  @Get('/country')
  async getMoviesCountry() {
    return await this.participantService.getParticipantCountries();
  }

  @Public()
  @Get('/statistic')
  async getParticipantStatistic(
    @Query() getParticipantStatisticRequest: GetParticipantStatisticRequest,
  ) {
    return await this.participantService.getParticipantStatistic(
      getParticipantStatisticRequest,
    );
  }

  @Get('/:id')
  @Public()
  async getParticipantById(@Param('id') id: number) {
    return await this.participantService.getParticipantById(id);
  }

  @Get('slug/:slug')
  @Public()
  async getParticipantBySlug(@Param('slug') slug: string) {
    return await this.participantService.getParticipantBySlug(slug);
  }

  @ApiAdminAuth('Update Participant')
  @Put('/:id')
  @Roles(Role.ADMIN)
  @UseInterceptors(FileInterceptor('avatar'))
  async updateParticipant(
    @Param('id') id: number,
    @Body() updateParticipantRequest: UpdateParticipantRequest,
    @UploadedFile() avatar: File,
  ) {
    return await this.participantService.updateParticipant(
      id,
      updateParticipantRequest,
      avatar,
    );
  }

  @ApiAdminAuth('Delete Participant')
  @Delete('/:id')
  @Roles(Role.ADMIN)
  async deleteParticipant(@Param('id') id: number) {
    return await this.participantService.deleteParticipant(id);
  }
}
