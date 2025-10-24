import { ConfigService } from '@nestjs/config';
import { ThrottlerModuleOptions } from '@nestjs/throttler';

export const throttlerConfig = (
  configService: ConfigService,
): ThrottlerModuleOptions => ({
  throttlers: [
    {
      ttl: configService.get<number>('THROTTLE_TTL', 60),
      limit: configService.get<number>('THROTTLE_LIMIT', 10),
    },
  ],
});
