import { z } from "zod";

const currencySchema = z
  .string()
  .length(3, "Currency must be a 3-letter code")
  .transform((s) => s.toUpperCase());

export const transactionAttemptSchema = z.object({
  agentId: z.string().uuid("Invalid agent ID"),
  accountId: z.string().uuid("Invalid account ID"),
  cardId: z.string().uuid("Invalid card ID").optional(),
  merchantId: z.string().uuid("Invalid merchant ID").optional(),
  amountMinor: z.number().int().min(1, "amountMinor must be a positive integer"),
  currency: currencySchema.default("USD"),
  direction: z.enum(["DEBIT", "CREDIT"], {
    errorMap: () => ({ message: "Direction must be DEBIT or CREDIT" }),
  }),
  metadata: z.record(z.unknown()).optional(),
});

export const transactionIdParamSchema = z.object({
  id: z.string().uuid("Invalid transaction ID"),
});

export const accountTransactionsParamSchema = z.object({
  accountId: z.string().uuid("Invalid account ID"),
});

export const agentTransactionsParamSchema = z.object({
  agentId: z.string().uuid("Invalid agent ID"),
});

export type TransactionAttemptBody = z.infer<typeof transactionAttemptSchema>;
export type TransactionIdParam = z.infer<typeof transactionIdParamSchema>;
export type AccountTransactionsParam = z.infer<typeof accountTransactionsParamSchema>;
export type AgentTransactionsParam = z.infer<typeof agentTransactionsParamSchema>;
