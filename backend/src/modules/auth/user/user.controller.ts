import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
  Request,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { UserService } from './user.service';
import { Public } from 'src/common/decorators/auth/public.auth';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { RegisterRequest } from 'src/auth/dto/register.request';
import { FileInterceptor } from '@nestjs/platform-express';
import { UpdateUserRequest } from './dto/update.user';
import { Roles } from 'src/common/decorators/auth/roles.decorator';
import { GetUserRequest } from './dto/get-user.request';
import { Role } from 'src/common/utils/constants/role.constant';
import { UpdatePasswordRequest } from './dto/update-password.request';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('')
  @ApiOperation({ summary: 'Get list users' })
  @ApiResponse({ status: 201, description: 'Get user success' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @Roles(Role.ADMIN)
  getUser(@Query() query: GetUserRequest) {
    return this.userService.getUser(query);
  }

  @Get('/manager')
  @ApiOperation({ summary: 'Get list manager for cinema' })
  @ApiResponse({ status: 201, description: 'Get manager success' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @Roles(Role.ADMIN)
  getManager() {
    return this.userService.getUnassignedManagers();
  }

  @Get('/statistic')
  @ApiOperation({ summary: 'Get users statistic' })
  @ApiResponse({ status: 201, description: 'Get user statistic success' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @Roles(Role.ADMIN)
  getUserStatistic() {
    return this.userService.getUserStatistic();
  }

  @Get('/:id')
  @ApiOperation({ summary: 'Get users' })
  @ApiResponse({ status: 201, description: 'Get user success' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  getUserById(@Param('id', ParseIntPipe) id: number, @Request() req) {
    if (req.user.role !== Role.ADMIN && id !== req.user.id) {
      throw new ForbiddenException('You are not allowed to get this user');
    }
    return this.userService.getUserById(id);
  }

  // create
  @ApiOperation({ summary: 'Create a user' })
  @ApiResponse({ status: 201, description: 'Create success' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @UseInterceptors(FileInterceptor('avatar'))
  @Post('/')
  @Public()
  createUser(
    @Body() createUserRequest: RegisterRequest,
    @UploadedFile() avatar: File,
  ) {
    return this.userService.create(createUserRequest, avatar);
  }

  //update
  @ApiOperation({ summary: 'Update user' })
  @ApiResponse({ status: 201, description: 'Update success' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @UseInterceptors(FileInterceptor('avatar'))
  @Put('/:id')
  updateUSer(
    @Param('id', ParseIntPipe) id: number,
    @Body()
    updateUserRequest: UpdateUserRequest,
    @UploadedFile() avatar: File,
    @Request() req,
  ) {
    return this.userService.update(id, updateUserRequest, avatar, req.user);
  }

  // update avatar
  @ApiOperation({ summary: 'Update user avatar' })
  @ApiResponse({ status: 201, description: 'Update success' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @UseInterceptors(FileInterceptor('avatar'))
  @Put('/:id/avatar')
  updateAvatar(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() avatar: File,
  ) {
    return this.userService.updateAvatarForUser(id, avatar);
  }

  // update password
  @ApiOperation({ summary: 'Update user password' })
  @ApiResponse({ status: 201, description: 'Update success' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @Put('/:id/password')
  updatePassword(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePasswordRequest: UpdatePasswordRequest,
  ) {
    return this.userService.updatePassword(id, updatePasswordRequest);
  }

  //delete
  @ApiOperation({ summary: 'Delete user' })
  @ApiResponse({ status: 201, description: 'Delete success' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @Delete('/:id')
  @Roles(Role.ADMIN)
  deleteUSer(@Param('id', ParseIntPipe) id: number) {
    return this.userService.delete(id);
  }
}
