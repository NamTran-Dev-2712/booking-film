import z from 'zod';
import { SnackType } from '../../../../constants/snack.constants';

export const createSnackSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name cannot exceed 100 characters'),

  price: z
    .number('Price must be a number')
    .nonnegative('Price must be at least 0')
    .refine(v => Math.round(v * 100) === v * 100, 'Price can have up to 2 decimal places'),

  description: z.string().max(500, 'Name cannot exceed 500 characters').optional(),

  type: z.nativeEnum(SnackType, 'Type is required'),

  thumbnail: z.union([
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
});

export type CreateSnackSchema = z.infer<typeof createSnackSchema>;
