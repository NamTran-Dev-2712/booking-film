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
import { ManufacturerService } from './manufacturer.service';
import { Roles } from 'src/common/decorators/auth/roles.decorator';
import { Role } from 'src/common/utils/constants/role.constant';
import { CreateManufacturerRequest } from './dto/create-manufacturer.request';
import { ApiAdminAuth } from 'src/common/decorators/swagger/api-admin-auth';
import { GetManufacturerRequest } from './dto/get-manufacturer.request';
import { Public } from 'src/common/decorators/auth/public.auth';
import { UpdateManufacturerRequest } from './dto/update-manufacturer.request';

@Controller('manufacturer')
export class ManufacturerController {
  constructor(private readonly manufacturerService: ManufacturerService) {}

  @ApiAdminAuth('Create a new manufacturer')
  @Post('/')
  @Roles(Role.ADMIN)
  async createManufacturer(
    @Body() createManufacturerRequest: CreateManufacturerRequest,
  ) {
    return await this.manufacturerService.createManufacturer(
      createManufacturerRequest,
    );
  }

  @Public()
  @Get('/')
  async getManufacturers(@Query() query: GetManufacturerRequest) {
    return await this.manufacturerService.getManufacturers(query);
  }

  @Public()
  @Get('/all')
  async getAllManufacturers() {
    return await this.manufacturerService.getAllManufacturers();
  }

  @Public()
  @Get('/statistic')
  async getManufacturerStatistic() {
    return await this.manufacturerService.getManufacturerStatistic();
  }

  @ApiAdminAuth('Update a manufacturer')
  @Put('/:id')
  @Roles(Role.ADMIN)
  async updateManufacturer(
    @Param('id') id: number,
    @Body() updateManufacturerRequest: UpdateManufacturerRequest,
  ) {
    return await this.manufacturerService.updateManufacturer(
      id,
      updateManufacturerRequest,
    );
  }

  @ApiAdminAuth('Delete a manufacturer')
  @Delete('/:id')
  @Roles(Role.ADMIN)
  async deleteManufacturer(@Param('id') id: number) {
    return await this.manufacturerService.deleteManufacturer(id);
  }
}
