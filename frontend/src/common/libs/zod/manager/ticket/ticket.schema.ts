import z from 'zod';
import { SeatType } from '../../../../constants/theater.constant';
import { TicketStatus } from '../../../../constants/ticket.constants';
import { MovieType } from '../../../../constants/movie.constant';

export const ticketSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name cannot exceed 100 characters'),

  seatType: z.nativeEnum(SeatType, 'SeatType is required'),

  movieType: z.nativeEnum(MovieType, 'MovieType is required'),

  status: z.nativeEnum(TicketStatus, 'TicketType is required').optional(),

  price: z
    .number('Price must be a number')
    .min(1, { message: 'Price must be at least 1' })
    .multipleOf(0.01, { message: 'Price can have up to 2 decimal places' }),
});

export type ticket = z.infer<typeof ticketSchema>;
