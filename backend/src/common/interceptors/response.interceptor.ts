/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { IResponse } from '../interfaces/response.interface';

@Injectable()
export class ResponseInterceptor<T>
  implements NestInterceptor<T, IResponse<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<IResponse<T>> {
    const now = new Date();
    return next.handle().pipe(
      map((data) => ({
        success: true,
        message: data?.message || 'Success',
        data: data?.result || data,
        meta: data?.meta,
        statusCode: context.switchToHttp().getResponse().statusCode,
        timestamp: now.toISOString(),
      })),
    );
  }
}
