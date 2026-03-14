import { z } from "zod";

export const approvalIdParamSchema = z.object({
  id: z.string().uuid("Invalid approval ID"),
});

export const transactionApprovalParamSchema = z.object({
  id: z.string().uuid("Invalid transaction ID"),
});

export const approveApprovalSchema = z.object({
  reviewerId: z.string().min(1, "reviewerId is required"),
  decisionReason: z.string().max(1000).optional(),
});

export const declineApprovalSchema = z.object({
  reviewerId: z.string().min(1, "reviewerId is required"),
  decisionReason: z.string().min(1, "decisionReason is required for decline").max(1000),
});

export type ApprovalIdParam = z.infer<typeof approvalIdParamSchema>;
export type TransactionApprovalParam = z.infer<typeof transactionApprovalParamSchema>;
export type ApproveApprovalBody = z.infer<typeof approveApprovalSchema>;
export type DeclineApprovalBody = z.infer<typeof declineApprovalSchema>;
