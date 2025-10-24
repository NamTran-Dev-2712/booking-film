import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Request,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterRequest } from './dto/register.request';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { LocalAuthGuard } from './local-auth.guard';
import { Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { LoginResponse } from './dto/login.response';
import { Public } from 'src/common/decorators/auth/public.auth';
import { LoginRequest } from './dto/login.request';
import { RefreshTokenGuard } from './refresh-token.guard';
import { AuthGuard } from '@nestjs/passport';
import { setAuthCookie } from 'src/common/helpers/set-auth-cookies';
import {
  ForgotPasswordRequest,
  ResetPasswordRequest,
} from './dto/forgot-password.request';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @ApiOperation({ summary: 'Login a user' })
  @ApiResponse({ status: 200, description: 'User logged in successfully' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  @ApiBody({ type: LoginRequest })
  @Public()
  @UseGuards(LocalAuthGuard)
  @Post('login')
  async login(@Request() req, @Res({ passthrough: true }) res: Response) {
    const data = await this.authService.login(req.user);

    setAuthCookie(data.accessToken, data.refreshToken, this.configService, res);

    const loginResponse: LoginResponse = {
      id: data.user.id,
      email: data.user.email,
      phone: data.user.phone,
      password: data.user.password ? true : false,
      avatar: data.user.avatar,
      role: data.user.role,
      birthday: data.user.birthday,
      sex: data.user.sex,
      full_name: data.user.fullName,
      public_id: data.user.publicId,
      status: data.user.status,
    };
    return loginResponse;
  }

  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, description: 'User registered successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @Public()
  @Post('register')
  @UseInterceptors(FileInterceptor('avatar'))
  register(
    @Body() registerRequest: RegisterRequest,
    @UploadedFile() avatar: File,
  ) {
    return this.authService.register(registerRequest, avatar);
  }

  @Public()
  @Get('google/login')
  @UseGuards(AuthGuard('google'))
  @ApiOperation({ summary: 'Login with Google (redirect)' })
  @ApiResponse({
    status: 302,
    description: 'Redirects the user to Google OAuth login page',
  })
  async googleLogin() {}

  @Public()
  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  @ApiOperation({ summary: 'Google OAuth callback' })
  @ApiResponse({
    status: 302,
    description:
      'If login successful, sets auth cookies (accessToken & refreshToken) and redirects to frontend',
  })
  async googleAuthRedirect(@Req() req, @Res() res: Response) {
    const data = await this.authService.login(req.user);
    setAuthCookie(data.accessToken, data.refreshToken, this.configService, res);

    // Redirect về frontend
    res.redirect(`${process.env.CLIENT_URL ?? ''}/auth/callback`);
  }

  @Get('profile')
  async getProfile(@Request() req, @Res({ passthrough: true }) res: Response) {
    const { accessToken, refreshToken, loginResponse } =
      await this.authService.getProfile(req.user.email);
    setAuthCookie(accessToken, refreshToken, this.configService, res);
    return loginResponse;
  }

  @Public()
  @Post('logout')
  logout(@Req() req: any, @Res({ passthrough: true }) res: Response) {
    res.clearCookie('access_token', {
      path: '/',
      secure: true,
      sameSite:
        this.configService.get('NODE_ENV') === 'production' ? 'none' : 'lax',
    });
    res.clearCookie('refresh_token', {
      path: '/',
      secure: true,
      sameSite:
        this.configService.get('NODE_ENV') === 'production' ? 'none' : 'lax',
    });
    return {
      success: true,
    };
  }

  @Public()
  @UseGuards(RefreshTokenGuard)
  @Post('refresh-token')
  async refreshTokens(
    @Req() req: any,
    @Res({ passthrough: true }) res: Response,
  ) {
    const data = await this.authService.refreshToken(req.user);

    setAuthCookie(data.accessToken, data.refreshToken, this.configService, res);

    return {
      success: true,
    };
  }

  @Public()
  @Post('forgot-password')
  async forgotPasword(@Body() request: ForgotPasswordRequest) {
    await this.authService.forgotPassword(request.email);
    return {
      success: true,
      message:
        'Nếu email tồn tại trong hệ thống, bạn sẽ nhận được email đặt lại mật khẩu.',
    };
  }
  @Public()
  @Post('reset-password')
  async resetPasword(@Body() request: ResetPasswordRequest) {
    return await this.authService.resetPassword(
      request.password,
      request.resetToken,
    );
  }
}
