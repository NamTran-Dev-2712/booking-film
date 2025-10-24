import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback } from 'passport-google-oauth20';
import { AuthService } from './auth.service';
import { RegisterGoogleRequest } from './dto/register.request';
@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(private authService: AuthService) {
    super({
      clientID: process.env.GOOGLE_CLIENT_ID ?? 'default client id',
      clientSecret: process.env.GOOGLE_SECRET ?? 'default google secret',
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
      scope: ['email', 'profile'],
    });
  }
  async validate(
    accessToken: string,
    refreshToken: string,
    profile: any,
    done: VerifyCallback,
  ): Promise<any> {
    const { id, displayName, emails, photos } = profile;
    const userGoogle: RegisterGoogleRequest = {
      email: emails?.[0]?.value,
      full_name: displayName,
      avatarUrl: photos?.[0]?.value,
    };
    const user = await this.authService.validateGoogleUser(userGoogle);
    done(null, user || false);
  }
}
