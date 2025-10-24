// src/schemas/login.schema.ts

import { z } from 'zod';

export const createLoginSchema = (
  t: (key: string, options?: Record<string, unknown>) => string
) => {
  return z.object({
    email: z.string().email(t('validation.email.invalid')).nonempty(t('validation.required')),

    password: z
      .string()
      .min(6, t('validation.password.minLength', { min: 6 }))
      .nonempty(t('validation.required')),
  });
};

export type LoginSchema = z.infer<ReturnType<typeof createLoginSchema>>;
