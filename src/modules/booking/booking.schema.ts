import { z } from 'zod';

export const BookingStatusSchema = z.enum(["confirmed", "cancelled"]);

export const CreateBookingSchema = z.object({
  event_id: z.uuid("Invalid event ID"),
  tickets_booked: z.number().int().positive("You must book at least one ticket"),
});

// Complete booking
export const BookingSchema = CreateBookingSchema.extend({
  id: z.uuid(),
  attendee_id: z.uuid(),
  status: BookingStatusSchema,
  total_price: z.number().min(0),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
});

// Update booking
export const UpdateBookingSchema = z.object({
  status: BookingStatusSchema,
});

// Types
export type TBooking = z.infer<typeof BookingSchema>;
export type TCreateBooking = z.infer<typeof CreateBookingSchema> & Pick<TBooking, "attendee_id" | "total_price">;
export type TUpdateBooking = z.infer<typeof UpdateBookingSchema>;
