import { z } from 'zod';

export const createResetPasswordSchema = (
  t: (key: string, options?: Record<string, unknown>) => string
) => {
  return z
    .object({
      password: z
        .string()
        .min(6, t('validation.password.minLength', { min: 6 }))
        .nonempty(t('validation.password.required')),
      confirmPassword: z
        .string()
        .min(6, t('validation.confirmPassword.minLength', { min: 6 }))
        .nonempty(t('validation.confirmPassword.required')),
    })
    .superRefine((data, ctx) => {
      if (data.password !== data.confirmPassword) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['confirmPassword'],
          message: t('validation.password.mismatch'),
        });
      }
    });
};

export type ResetPasswordSchema = z.infer<ReturnType<typeof createResetPasswordSchema>>;
