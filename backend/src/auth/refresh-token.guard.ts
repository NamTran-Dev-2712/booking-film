import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class RefreshTokenGuard extends AuthGuard('jwt-refresh') {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }

  handleRequest(err: any, user: any) {
    if (user) return user;
    throw new UnauthorizedException({
      i18nKey: 'REFRESH_TOKEN_INVALID',
      message: 'Refresh token invalid or expired',
    });
  }
}
