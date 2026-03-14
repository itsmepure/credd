import { z } from "zod";

export const auditLogIdParamSchema = z.object({
  id: z.string().uuid("Invalid audit log ID"),
});

export const entityAuditLogParamSchema = z.object({
  entityType: z.string().min(1, "entityType is required"),
  entityId: z.string().min(1, "entityId is required"),
});

export const auditLogFilterQuerySchema = z.object({
  entityType: z.string().optional(),
  entityId: z.string().optional(),
  action: z.string().optional(),
  actorType: z.string().optional(),
  actorId: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(500).optional(),
});

export type AuditLogIdParam = z.infer<typeof auditLogIdParamSchema>;
export type EntityAuditLogParam = z.infer<typeof entityAuditLogParamSchema>;
export type AuditLogFilterQuery = z.infer<typeof auditLogFilterQuerySchema>;
