import { z } from "zod";
import type { TUser } from "../auth/auth.schema";

export const PriceSchema = z
  .number()
  .min(0, "Price cannot be negative")
  .max(99999999.99)
  .multipleOf(0.01, "Price can have at most 2 decimal places");

// Create event
export const CreateEventSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(255),
  description: z.string().trim().min(1, "Description is required"),
  category: z.string().trim().min(1, " Category is required").max(100),
  date: z.coerce.date(),
  location: z.string().trim().min(1, "Location is required").max(255),
  total_seats: z.number().int().positive("Total seats must be greater than 0"),
  price: PriceSchema,
});

// Complete event
export const EventSchema = CreateEventSchema.extend({
  id: z.uuid(),
  available_seats: z.number().int().min(0),
  organizer_id: z.uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
});

// Update event
export const UpdateEventSchema = CreateEventSchema.extend({
  available_seats: z.number().int().min(0),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

// Types
export type TEvent = z.infer<typeof EventSchema>;
export type TPEvent = TEvent & { organizer: Partial<TUser> };
export type TCreateEvent = z.infer<typeof CreateEventSchema>;
export type TUpdateEvent = z.infer<typeof UpdateEventSchema>;
