import { applyDecorators } from '@nestjs/common';
import { Type } from 'class-transformer';
import { IsArray, IsInt } from 'class-validator';

export function IsIntArray() {
  return applyDecorators(
    IsArray(),
    Type(() => Number),
    IsInt({ each: true }),
  );
}
