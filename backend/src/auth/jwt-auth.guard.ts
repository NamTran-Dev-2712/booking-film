import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from 'src/common/decorators/auth/public.auth';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // For public routes, we still want to try to authenticate but not require it
    if (isPublic) {
      try {
        const result = await super.canActivate(context);
        return result as boolean;
      } catch (error) {
        // For public routes, allow access even if authentication fails
        return true;
      }
    }

    return super.canActivate(context) as boolean;
  }

  handleRequest(err: any, user: any, info: any, context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // If we have a user, return it regardless of public/private
    if (user) {
      return user;
    }

    // For public routes, return null instead of throwing error
    if (isPublic) {
      return null;
    }

    // For protected routes, throw error if no user
    if (err || !user) {
      throw new UnauthorizedException({
        i18nKey: 'REFRESH_TOKEN_INVALID',
        message: 'Token invalid or expired',
      });
    }

    return user;
  }
}
