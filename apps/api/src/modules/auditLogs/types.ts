// Audit log entry for persistence. Action values align with Prisma AuditLogAction enum.
export interface CreateAuditLogEntry {
  entityType: string;
  entityId: string;
  action: string;
  actorType: string;
  actorId?: string | null;
  traceId?: string | null;
  payloadJson?: object | null;
}

// Read model for API responses
export interface AuditLog {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  actorType: string;
  actorId: string | null;
  traceId: string | null;
  payloadJson: object | null;
  createdAt: string;
}
