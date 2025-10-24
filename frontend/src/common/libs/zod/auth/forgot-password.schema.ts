import { z } from 'zod';

export const createForgotPasswordSchema = (
  t: (key: string, options?: Record<string, unknown>) => string
) => {
  return z.object({
    email: z.string().nonempty(t('validation.email.required')).email(t('validation.email.invalid')),
  });
};

export type ForgotPasswordSchema = z.infer<ReturnType<typeof createForgotPasswordSchema>>;
