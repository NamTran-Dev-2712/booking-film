import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { PayloadJwt } from 'src/common/interfaces/payload-jwt.interface';

export const GetUser = createParamDecorator(
  (
    data: keyof PayloadJwt | undefined,
    ctx: ExecutionContext,
  ): PayloadJwt | any => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as PayloadJwt;

    return user;
  },
);
