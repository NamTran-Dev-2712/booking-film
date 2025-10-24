import { z } from 'zod';
import { Sex } from '../../../../common/constants/sex.constants';

export const createUpdateInfoSchema = (
  t: (key: string, options?: Record<string, unknown>) => string
) => {
  return z.object({
    full_name: z.string().min(1, t('validation.fullName.required')),

    phone: z
      .string()
      .refine(
        val => !val || /^(0|\+84)(3[2-9]|5[6|8|9]|7[0|6-9]|8[1-5]|9[0-9])[0-9]{7}$/.test(val),
        { message: t('validation.phone.invalid') }
      ),

    dob: z.date(t('validation.birthday.invalid')).min(10, t('validation.birthday.invalid')),
    gender: z
      .enum([Sex.Male, Sex.Female, 'other'], t('validation.gender.required'))
      .refine(val => !val || Object.values(Sex).includes(val as Sex) || val === 'other', {
        message: t('validation.gender.invalid'),
      }),
  });
};

export type UpdateInfoSchema = z.infer<ReturnType<typeof createUpdateInfoSchema>>;
