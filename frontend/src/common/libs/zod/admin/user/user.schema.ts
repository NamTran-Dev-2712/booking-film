import z from 'zod';
import { Sex } from '../../../../constants/sex.constants';
import { Role } from '../../../../constants/user.constants';
export const userSchema = z
  .object({
    name: z
      .string({
        error: 'Name is required',
      })
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name cannot exceed 100 characters')
      .regex(
        /^[\p{L}\p{M}\s'-]+$/u,
        'Name can only contain letters, spaces, apostrophes, and hyphens'
      ),
    phone: z.string().regex(/^(0|\+84)(3[2-9]|5[6|8|9]|7[0|6-9]|8[1-5]|9[0-9])[0-9]{7}$/, {
      message: 'Phone number is not valid',
    }),
    email: z.email('Email is not valid'),
    password: z.string().min(6, 'Password must be at least 2 characters'),
    confirm_password: z.string(),
    sex: z.enum(Sex).refine(val => !!val, {
      message: 'Please select your sex',
    }),
    role: z.enum(Role).refine(val => !!val, {
      message: 'Please select your role',
    }),
    birthday: z
      .date({
        error: 'Birthday is required',
      })
      .max(new Date(), 'Birthday cannot be in the future')
      .refine(date => {
        const minDate = new Date();
        minDate.setFullYear(minDate.getFullYear() - 120);
        return date >= minDate;
      }, 'User is too old (max 120 years)'),
    avatar: z.union([
      z
        .instanceof(File)
        .refine(file => file.size <= 4 * 1024 * 1024, {
          message: 'File size must be less than 4MB',
        })
        .refine(file => file.type.startsWith('image/'), {
          message: 'Only image files are allowed',
        }),
      z.string().url().or(z.string().min(1)),
    ]),
  })
  .refine(
    data => {
      const age = new Date().getFullYear() - data.birthday.getFullYear();
      return age >= 18;
    },
    {
      message: 'User must be at least 18 years old',
      path: ['birthday'],
    }
  )
  .refine(data => data.password === data.confirm_password, {
    message: 'Mật khẩu không khớp',
    path: ['confirm_password'],
  });

export type UserSchema = z.infer<typeof userSchema>;
