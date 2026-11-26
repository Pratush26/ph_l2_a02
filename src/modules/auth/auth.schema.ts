import { z } from 'zod';

export const UserRoleSchema = z.enum(['attendee', 'organizer']);

export const loginSchema = z.object({
    email: z.email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
});
export const signupSchema = loginSchema.extend({
  name: z.string().trim().min(1, 'Name is required').max(255),
  role: UserRoleSchema.default('attendee'),
});
export const userSchema = signupSchema.extend({
  id: z.uuid(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
});

export type TUser = z.infer<typeof userSchema>;
export type TSignup = z.infer<typeof signupSchema>;
export type TLogin = z.infer<typeof loginSchema>;