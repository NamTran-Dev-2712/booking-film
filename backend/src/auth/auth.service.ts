import { Injectable, NotFoundException } from '@nestjs/common';
import { RegisterGoogleRequest, RegisterRequest } from './dto/register.request';
import { UserService } from 'src/modules/auth/user/user.service';
import { RegisterResponse } from './dto/register.response';
import { comparePassword } from 'src/common/libs/bcrypt';
import { User } from '@prisma/client';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PayloadJwt } from 'src/common/interfaces/payload-jwt.interface';
import { LoginResponse } from './dto/login.response';
import * as crypto from 'crypto';
import { UpdateAvatar } from 'src/modules/auth/user/dto/update.user';
import { MailService } from 'src/config/nodemailer/mail.service';
import { ForgotPasswordRequest } from './dto/forgot-password.request';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private mailService: MailService,
  ) {}

  async login(user: User) {
    const payload: PayloadJwt = {
      id: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
    };

    const accessToken = await this.generateAccessToken(payload);
    const refreshToken = await this.generateRefreshToken(payload);

    return {
      user,
      accessToken,
      refreshToken,
    };
  }

  async validateUser(email: string, password: string) {
    const user = await this.userService.getUserByEmail(email);

    if (
      user &&
      user.password &&
      (await comparePassword(password, user.password))
    ) {
      return user;
    }
    return null;
  }

  async validateGoogleUser(googleUser: RegisterGoogleRequest) {
    const user = await this.userService.getUserByEmail(googleUser.email);
    if (user) {
      if (!user.avatar && googleUser.avatarUrl) {
        const userUpdate: UpdateAvatar = {
          userId: user.id,
          avatarUrl: googleUser.avatarUrl,
        };
        return await this.userService.updateAvatar(userUpdate);
      }
      return user;
    }
    return await this.userService.registerGoogle(googleUser);
  }

  async forgotPassword(email: string) {
    const user = await this.userService.getUserByEmail(email);
    if (user) {
      const token = crypto.randomBytes(32).toString('hex');
      const expiry = new Date(
        Date.now() + Number(process.env.RESET_TOKEN_EXPIRY),
      );
      await this.userService.updateResetToken(email, token, expiry);
      await this.mailService.sendResetPasswordEmail(email, token);
    }
    return user;
  }

  async resetPassword(newPassword: string, token: string) {
    const user = await this.userService.getUserByResetToken(token);
    if (user) {
      const reset = await this.userService.resetPassword(user.id, newPassword);
      return reset;
    }
    return null;
  }

  async register(registerRequest: RegisterRequest, avatar: File) {
    const user = await this.userService.register(registerRequest, avatar);

    const response: RegisterResponse = {
      id: user.id,
      email: user.email,
    };

    return response;
  }

  async getProfile(email: string) {
    const user = await this.userService.getUserByEmail(email);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const loginResponse: LoginResponse = {
      avatar: user.avatar,
      email: user.email,
      id: user.id,
      phone: user.phone,
      password: user.password ? true : false,
      role: user.role,
      birthday: user.birthday,
      sex: user.sex,
      full_name: user.fullName,
      public_id: user.publicId,
      status: user.status,
    };

    const payload: PayloadJwt = {
      id: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
    };

    const accessToken = await this.generateAccessToken(payload);
    const refreshToken = await this.generateRefreshToken(payload);

    return {
      accessToken,
      refreshToken,
      loginResponse,
    };
  }

  async generateAccessToken(payload: PayloadJwt) {
    return await this.jwtService.signAsync(payload, {
      secret: this.configService.get('JWT_SECRET'),
      expiresIn: this.configService.get('JWT_EXPIRES_IN'),
    });
  }

  async generateRefreshToken(payload: PayloadJwt) {
    return await this.jwtService.signAsync(payload, {
      secret: this.configService.get('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.get('JWT_REFRESH_EXPIRES_IN'),
    });
  }

  async refreshToken(payload: PayloadJwt) {
    const { exp, iat, ...rest } = payload as any;
    return {
      accessToken: await this.generateAccessToken(rest),
      refreshToken: await this.generateRefreshToken(rest),
    };
  }
}
