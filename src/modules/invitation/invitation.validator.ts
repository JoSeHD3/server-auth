import { z } from 'zod';

export const invitationIdParamsSchema = z.object({
  invitationId: z.string().min(1, 'invitationId is required'),
});

export const createInvitationBodySchema = z.object({
  name: z.string().trim().min(3).max(25).transform((val) => val.charAt(0).toUpperCase() + val.slice(1).toLowerCase()),
  surname: z.string().trim().min(3).max(25).transform((val) => val.charAt(0).toUpperCase() + val.slice(1).toLowerCase()),
  age: z.coerce.number().int().min(1).max(99),
});

export type InvitationIdParams = z.infer<typeof invitationIdParamsSchema>;
export type CreateInvitationBody = z.infer<typeof createInvitationBodySchema>;