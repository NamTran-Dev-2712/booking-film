import { ConfigService } from '@nestjs/config';
import { Response } from 'express';

export const setAuthCookie = (
  accessToken: string,
  refreshToken: string,
  configService: ConfigService,
  res: Response,
) => {
  res.cookie('access_token', accessToken, {
    httpOnly: true,
    secure: configService.get('NODE_ENV') === 'production',
    sameSite: configService.get('NODE_ENV') === 'production' ? 'none' : 'lax',
    path: '/',
    maxAge: configService.get('COOKIE_ACCESS_TOKEN_MAX_AGE'),
  });

  res.cookie('refresh_token', refreshToken, {
    httpOnly: true,
    secure: configService.get('NODE_ENV') === 'production',
    sameSite: configService.get('NODE_ENV') === 'production' ? 'none' : 'lax',
    path: '/',
    maxAge: configService.get('COOKIE_REFRESH_TOKEN_MAX_AGE'),
  });
};
