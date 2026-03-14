import { z } from "zod";

const last4Schema = z
  .string()
  .length(4, "last4 must be exactly 4 characters")
  .regex(/^\d{4}$/, "last4 must be exactly 4 digits");

export const createCardSchema = z.object({
  agentId: z.string().uuid("Invalid agent ID"),
  accountId: z.string().uuid("Invalid account ID"),
  last4: last4Schema,
  brand: z.string().max(50).optional(),
  network: z.string().max(50).optional(),
  cardRef: z.string().max(255).optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const cardIdParamSchema = z.object({
  id: z.string().uuid("Invalid card ID"),
});

export const accountCardsParamSchema = z.object({
  accountId: z.string().uuid("Invalid account ID"),
});

export const updateCardStatusSchema = z.object({
  status: z.enum(["active", "frozen", "terminated"], {
    errorMap: () => ({ message: "Status must be active, frozen, or terminated" }),
  }),
});

export const toggleCardSpendingSchema = z.object({
  spendingEnabled: z.boolean(),
});

export type CreateCardBody = z.infer<typeof createCardSchema>;
export type CardIdParam = z.infer<typeof cardIdParamSchema>;
export type AccountCardsParam = z.infer<typeof accountCardsParamSchema>;
export type UpdateCardStatusBody = z.infer<typeof updateCardStatusSchema>;
export type ToggleCardSpendingBody = z.infer<typeof toggleCardSpendingSchema>;
