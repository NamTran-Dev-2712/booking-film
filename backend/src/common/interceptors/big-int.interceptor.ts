import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

function replaceBigInt(value: any): any {
  if (typeof value === 'bigint') return value.toString();

  if (Array.isArray(value)) {
    return value.map(replaceBigInt);
  }

  if (value && typeof value === 'object') {
    if (Buffer.isBuffer(value) || value instanceof Date) return value;
    if (typeof (value as any).pipe === 'function') return value; // stream (StreamableFile)

    const out: any = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = replaceBigInt(v);
    }
    return out;
  }

  return value; // primitives, null, undefined, string, number, boolean
}

@Injectable()
export class BigIntSerializerInterceptor implements NestInterceptor {
  intercept(_: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((data) => {
        if (
          data === undefined ||
          data === null ||
          typeof data === 'string' ||
          typeof data === 'number' ||
          typeof data === 'boolean'
        ) {
          return data;
        }
        // Buffer/Stream giữ nguyên
        if (Buffer.isBuffer(data)) return data;
        if (typeof (data as any).pipe === 'function') return data;

        return replaceBigInt(data);
      }),
    );
  }
}
