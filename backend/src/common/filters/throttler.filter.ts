/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Catch, ArgumentsHost } from '@nestjs/common';
import { ThrottlerException } from '@nestjs/throttler';
import { Response } from 'express';
import { IResponse } from '../interfaces/response.interface';

@Catch(ThrottlerException)
export class ThrottlerFilter {
  catch(exception: ThrottlerException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = 429; // HTTP 429 Too Many Requests
    const exceptionResponse = exception.getResponse();

    const errorResponse: IResponse<null> = {
      success: false,
      message: 'Too many requests',
      errors: {
        retryAfter:
          typeof exceptionResponse === 'object'
            ? (exceptionResponse as any).retryAfter
            : null,
        limit:
          typeof exceptionResponse === 'object'
            ? (exceptionResponse as any).limit
            : null,
      },
      statusCode: status,
      timestamp: new Date().toISOString(),
    };

    response.status(status).json(errorResponse);
  }
}
