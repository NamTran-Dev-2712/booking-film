import { z } from 'zod';
import { Sex } from '../../../../common/constants/sex.constants';

export const createRegisterSchema = (
  t: (key: string, options?: Record<string, unknown>) => string
) => {
  const sexValues = Object.values(Sex) as [string, ...string[]];

  return z
    .object({
      full_name: z.string().nonempty(t('validation.fullName.required')),

      phone: z
        .string()
        .regex(/^(0|\+84)(3[2-9]|5[6|8|9]|7[0|6-9]|8[1-5]|9[0-9])[0-9]{7}$/, {
          message: t('validation.phone.invalid'),
        })
        .nonempty(t('validation.required')),

      email: z.string().email(t('validation.email.invalid')).nonempty(t('validation.required')),

      password: z
        .string()
        .min(6, t('validation.password.minLength', { min: 6 }))
        .nonempty(t('validation.required')),

      confirm_password: z
        .string()
        .min(6, t('validation.password.minLength', { min: 6 }))
        .nonempty(t('validation.confirm_password.required')),
      birthday: z.date(t('validation.birthday.invalid')).min(10, t('validation.birthday.invalid')),

      sex: z.enum(sexValues, t('validation.gender.required')),

      avatar: z
        .instanceof(File)
        .refine(file => file.type.startsWith('image/'), { message: t('validation.invalid_format') })
        .optional(),
    })
    .superRefine((data, ctx) => {
      if (data.password !== data.confirm_password) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['confirm_password'],
          message: t('validation.mismatch'),
        });
      }
    });
};

export type RegisterSchema = z.infer<ReturnType<typeof createRegisterSchema>>;
