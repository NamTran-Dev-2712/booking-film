import { z } from 'zod';

export const scheduleSchema = z.object({
  movie: z
    .object({
      id: z.number(),
      title_vi: z.string(),
    })
    .nullable()
    .refine(val => val !== null, { message: 'Movie is required' }),

  theater: z
    .object({
      id: z.number(),
      name: z.string(),
    })
    .nullable()
    .refine(val => val !== null, { message: 'Theater is required' }),

  date: z.date({ error: 'Date is required' }),
  time: z.date({ error: 'Time is required' }),
});

export type ScheduleFormData = z.infer<typeof scheduleSchema>;
