import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Socket } from 'socket.io';
import * as cookie from 'cookie';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class WsJwtGuard implements CanActivate {
  canActivate(ctx: ExecutionContext): boolean {
    const client = ctx.switchToWs().getClient<Socket>();
    const raw = client.handshake.headers.cookie ?? '';
    const cookies = cookie.parse(raw);
    const token = cookies['access_token'];
    if (!token) throw new UnauthorizedException('Missing access_token cookie');

    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET!) as any;
      // gắn user vào socket để decorator lấy
      (client.data as any).user = payload;
      return true;
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
