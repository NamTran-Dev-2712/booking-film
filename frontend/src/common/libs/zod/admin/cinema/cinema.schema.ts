import { z } from 'zod';

export const cinemaSchema = z.object({
  name: z
    .string({ error: 'Please enter cinema name' })
    .trim()
    .min(2, 'Cinema name must be at least 2 characters')
    .max(255, 'Cinema name must be at most 255 characters'),

  image: z.union([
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

  userId: z
    .number({ error: 'Missing userId' })
    .int('userId must be an integer')
    .positive('userId must be greater than 0'),

  province: z.string({ error: 'Please select Province/City' }).trim(),

  ward: z.string({ error: 'Please select Ward' }).trim(),

  status: z.boolean().optional(),

  street: z
    .string({ error: 'Please enter house number, street name' })
    .trim()
    .min(2, 'Street name is too short')
    .max(255, 'Street name is too long'),
});

export type CinemaSchema = z.infer<typeof cinemaSchema>;
