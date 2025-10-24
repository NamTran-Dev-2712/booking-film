import z from 'zod';

export const createDirectorSchema = z
  .object({
    name: z
      .string()
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name cannot exceed 100 characters')
      .regex(
        /^[\p{L}\p{M}\s'-]+$/u,
        'Name can only contain letters, spaces, apostrophes, and hyphens'
      ),

    birthday: z
      .date()
      .max(new Date(), 'Birthday cannot be in the future')
      .refine(date => {
        const minDate = new Date();
        minDate.setFullYear(minDate.getFullYear() - 120);
        return date >= minDate;
      }, 'Actor is too old (max 120 years)')
      .optional(),

    height: z
      .number()
      .int('Height must be a whole number')
      .positive('Height must be positive')
      .min(50, 'Height must be at least 50cm')
      .max(300, 'Height cannot exceed 300cm')
      .optional(),

    country: z
      .object({
        code: z.string(),
        emoji: z.string(),
        name: z.string(),
        title: z.string(),
        unicode: z.string(),
      })
      .optional(),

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

    biography: z.string().max(2000, 'Biography cannot exceed 2000 characters').optional(),
  })
  .refine(
    data => {
      if (!data.birthday) return true; // Nếu không có birthday thì bỏ qua
      const age = new Date().getFullYear() - data.birthday.getFullYear();
      return age >= 18;
    },
    {
      message: 'Actor must be at least 18 years old',
      path: ['birthday'],
    }
  );

export type CreateDirectorSchema = z.infer<typeof createDirectorSchema>;
