import { z } from "zod";

const POLICY_TYPES = [
  "SPEND_LIMIT",
  "MERCHANT_ALLOWLIST",
  "MERCHANT_BLOCKLIST",
  "APPROVAL_REQUIRED",
  "TIME_WINDOW",
] as const;

export const policyTypeSchema = z.enum(POLICY_TYPES);

const policyConfigSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("SPEND_LIMIT"),
    limitMinor: z.number().int().min(0),
    interval: z.enum(["daily", "weekly", "monthly"]),
  }),
  z.object({
    type: z.literal("MERCHANT_ALLOWLIST"),
    merchantIds: z.array(z.string().uuid()).min(0),
  }),
  z.object({
    type: z.literal("MERCHANT_BLOCKLIST"),
    merchantIds: z.array(z.string().uuid()).min(0),
  }),
  z.object({
    type: z.literal("APPROVAL_REQUIRED"),
    thresholdMinor: z.number().int().min(0),
  }),
  z.object({
    type: z.literal("TIME_WINDOW"),
    startHour: z.number().int().min(0).max(23),
    endHour: z.number().int().min(0).max(23),
    timezone: z.string().min(1).max(64),
  }),
]);

export const createPolicySchema = z
  .object({
    name: z.string().min(1, "Name is required").max(255),
    type: policyTypeSchema,
    description: z.string().max(1000).optional(),
    config: z.record(z.unknown()),
  })
  .refine(
    (data) => {
      const configWithType = { ...data.config, type: data.type };
      const result = policyConfigSchema.safeParse(configWithType);
      return result.success;
    },
    { message: "Config does not match policy type", path: ["config"] }
  );

export const policyIdParamSchema = z.object({
  id: z.string().uuid("Invalid policy ID"),
});

export const updatePolicyStatusSchema = z.object({
  status: z.enum(["active", "disabled"], {
    errorMap: () => ({ message: "Status must be active or disabled" }),
  }),
});

export const createPolicyAssignmentSchema = z.object({
  policyId: z.string().uuid("Invalid policy ID"),
  targetType: z.enum(["AGENT", "ACCOUNT", "CARD"], {
    errorMap: () => ({ message: "Target type must be AGENT, ACCOUNT, or CARD" }),
  }),
  targetId: z.string().uuid("Invalid target ID"),
  priority: z.number().int().min(0).max(1000).optional().default(100),
});

export const agentIdParamSchema = z.object({
  agentId: z.string().uuid("Invalid agent ID"),
});

export const accountIdParamSchema = z.object({
  accountId: z.string().uuid("Invalid account ID"),
});

export const cardIdParamSchema = z.object({
  cardId: z.string().uuid("Invalid card ID"),
});

export type CreatePolicyBody = z.infer<typeof createPolicySchema>;
export type PolicyIdParam = z.infer<typeof policyIdParamSchema>;
export type UpdatePolicyStatusBody = z.infer<typeof updatePolicyStatusSchema>;
export type CreatePolicyAssignmentBody = z.infer<typeof createPolicyAssignmentSchema>;
export type AgentIdParam = z.infer<typeof agentIdParamSchema>;
export type AccountIdParam = z.infer<typeof accountIdParamSchema>;
export type CardIdParam = z.infer<typeof cardIdParamSchema>;

export function validatePolicyConfig(
  type: string,
  config: unknown
): { success: true; config: object } | { success: false; error: string } {
  const configWithType =
    typeof config === "object" && config !== null ? { ...(config as Record<string, unknown>), type } : { type };
  const result = policyConfigSchema.safeParse(configWithType);
  if (result.success) {
    return { success: true, config: result.data as unknown as object };
  }
  const first = result.error.errors[0];
  return { success: false, error: first?.message ?? "Invalid config" };
}
