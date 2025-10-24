import z from 'zod';
import { MovieStatus, MovieType, SubType } from '../../../../constants/movie.constant';

export const createMovieSchema = z.object({
  titleVietnamese: z
    .string({
      message: 'Title is required',
    })
    .min(2, 'Title must be at least 2 characters')
    .max(255, 'Title cannot exceed 255 characters'),
  titleEnglish: z
    .string({
      message: 'Title is required',
    })
    .min(2, 'Title must be at least 2 characters')
    .max(255, 'Title cannot exceed 255 characters'),
  descriptionVietnamese: z
    .string()
    .max(2000, 'Description cannot exceed 2000 characters')
    .optional()
    .or(z.literal('')),
  descriptionEnglish: z
    .string()
    .max(2000, 'Description cannot exceed 2000 characters')
    .optional()
    .or(z.literal('')),
  thumbnail: z
    .instanceof(File, {
      message: 'Thumbnail is required',
    })
    .refine(file => file.size <= 4 * 1024 * 1024, {
      message: 'File size must be less than 4MB',
    })
    .refine(file => file.type.startsWith('image/'), {
      message: 'Only image files are allowed',
    }),
  premiereDate: z.date().nullable().optional(),
  duration: z
    .number()
    .int('Duration must be a whole number')
    .positive('Duration must be positive')
    .min(1, 'Duration must be at least 1 minute')
    .max(600, 'Duration cannot exceed 600 minutes')
    .nullable()
    .optional(),
  country: z
    .object({
      code: z.string(),
      emoji: z.string(),
      name: z.string(),
      title: z.string(),
      unicode: z.string(),
    })
    .nullable()
    .optional(),
  ageCondition: z
    .number()
    .int('Age Condition must be a whole number')
    .min(0, 'Age Condition cannot be negative')
    .max(18, 'Age Condition cannot exceed 18')
    .nullable()
    .optional(),
  movieType: z.object(
    {
      name: z.string(),
      code: z.nativeEnum(MovieType),
    },
    {
      message: 'Movie Type is required',
    }
  ),
  movieSubType: z.object(
    {
      name: z.string(),
      code: z.nativeEnum(SubType),
    },
    {
      message: 'Movie Sub Type is required',
    }
  ),
  manufacturer: z
    .object({
      id: z.number(),
      name: z.string(),
    })
    .nullable()
    .optional(),
  trailerUrl: z.string().url('Invalid URL format').optional().or(z.literal('')),
  categories: z
    .array(
      z.object({
        id: z.number(),
        name: z.string(),
      })
    )
    .min(1, 'At least one category is required'),
  actors: z
    .array(
      z.object({
        id: z.number(),
        name: z.string(),
        avatar: z.string(),
      })
    )
    .min(1, 'At least one actor is required'),
  directors: z
    .array(
      z.object({
        id: z.number(),
        name: z.string(),
        avatar: z.string(),
      })
    )
    .min(1, 'At least one director is required'),
  status: z
    .object({
      name: z.string(),
      code: z.nativeEnum(MovieStatus),
    })
    .optional(),
});

export type CreateMovieSchema = z.infer<typeof createMovieSchema>;
