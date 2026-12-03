import { z } from 'zod';

/** The signed-in Customer's profile, shared by Account and Auth API flows. */
export const ProfileSchema = z.object({
  id: z.number(),
  email: z.email(),
  firstName: z.string(),
  lastName: z.string(),
  phone: z.string().optional(),
  avatar: z.string().nullable(),
  role: z.enum(['customer', 'admin', 'staff']),
  isActive: z.boolean(),
  createdAt: z.iso.datetime(),
});

export const ProfileUpdateInputSchema = ProfileSchema.partial();

export type Profile = z.infer<typeof ProfileSchema>;
export type ProfileUpdateInput = z.infer<typeof ProfileUpdateInputSchema>;
