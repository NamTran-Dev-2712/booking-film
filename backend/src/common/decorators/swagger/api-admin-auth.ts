import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';

export function ApiAdminAuth(summary: string) {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary,
      description: 'Requires authentication and ADMIN role',
    }),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
    ApiResponse({ status: 403, description: 'Forbidden' }),
  );
}
