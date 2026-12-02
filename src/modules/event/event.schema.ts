import { z } from "zod";
import type { TUser } from "../auth/auth.schema";

// Float-safe "at most 2 decimal places" check (multipleOf(0.01) fails on e.g. 19.99)
export const PriceSchema = z
  .number("Price must be a number")
  .min(0, "Price cannot be negative")
  .max(99999999.99, "Price is too large")
  .refine((v) => Math.abs(Math.round(v * 100) - v * 100) < 1e-6, {
    message: "Price can have at most 2 decimal places",
  });

// Only real date strings are accepted (coerce would turn null/numbers/booleans into dates)
export const DateSchema = z
  .string("Date must be a valid date string")
  .trim()
  .refine((v) => v.length > 0 && !Number.isNaN(Date.parse(v)), {
    message: "Date must be a valid date",
  });

// Create event
export const CreateEventSchema = z.object({
  title: z.string("Title is required").trim().min(1, "Title is required").max(255),
  description: z
    .string("Description is required")
    .trim()
    .min(1, "Description is required"),
  category: z
    .string("Category is required")
    .trim()
    .min(1, "Category is required")
    .max(100),
  date: DateSchema,
  location: z
    .string("Location is required")
    .trim()
    .min(1, "Location is required")
    .max(255),
  total_seats: z
    .number("Total seats must be a number")
    .int("Total seats must be an integer")
    .positive("Total seats must be greater than 0"),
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

// Update event: only the client-editable fields, at least one required.
// available_seats / organizer_id are never accepted from the client.
export const UpdateEventSchema = CreateEventSchema.partial().refine(
  (data) => Object.values(data).some((v) => v !== undefined),
  { message: "At least one field is required to update" },
);

// Types
export type TEvent = z.infer<typeof EventSchema>;
export type TPEvent = TEvent & { organizer: Partial<TUser> };
export type TCreateEvent = z.infer<typeof CreateEventSchema>;
export type TUpdateEvent = z.infer<typeof UpdateEventSchema>;
