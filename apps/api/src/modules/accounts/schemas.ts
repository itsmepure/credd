import { z } from "zod";

const currencySchema = z
  .string()
  .length(3, "Currency must be a 3-letter code")
  .transform((s) => s.toUpperCase());

export const createAccountSchema = z.object({
  agentId: z.string().uuid("Invalid agent ID"),
  name: z.string().min(1, "Name is required").max(255),
  currency: currencySchema.default("USD"),
  accountRef: z.string().max(255).optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const accountIdParamSchema = z.object({
  id: z.string().uuid("Invalid account ID"),
});

export const agentAccountsParamSchema = z.object({
  agentId: z.string().uuid("Invalid agent ID"),
});

export const updateAccountStatusSchema = z.object({
  status: z.enum(["active", "frozen", "closed"], {
    errorMap: () => ({ message: "Status must be active, frozen, or closed" }),
  }),
});

export type CreateAccountBody = z.infer<typeof createAccountSchema>;
export type AccountIdParam = z.infer<typeof accountIdParamSchema>;
export type AgentAccountsParam = z.infer<typeof agentAccountsParamSchema>;
export type UpdateAccountStatusBody = z.infer<typeof updateAccountStatusSchema>;
