import { prisma } from "../../lib/prisma.js";
import type { AuditLog, CreateAuditLogEntry } from "./types.js";
import type { AuditLogAction } from "@prisma/client";

function toAuditLog(row: {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  actorType: string;
  actorId: string | null;
  traceId: string | null;
  payloadJson: unknown;
  createdAt: Date;
}): AuditLog {
  return {
    id: row.id,
    entityType: row.entityType,
    entityId: row.entityId,
    action: row.action,
    actorType: row.actorType,
    actorId: row.actorId,
    traceId: row.traceId,
    payloadJson:
      row.payloadJson != null && typeof row.payloadJson === "object"
        ? (row.payloadJson as object)
        : null,
    createdAt: row.createdAt.toISOString(),
  };
}

export interface ListAuditLogsFilter {
  entityType?: string;
  entityId?: string;
  action?: string;
  actorType?: string;
  actorId?: string;
  limit?: number;
}

export const auditLogsRepository = {
  async create(entry: CreateAuditLogEntry): Promise<string> {
    const row = await prisma.auditLog.create({
      data: {
        entityType: entry.entityType,
        entityId: entry.entityId,
        action: entry.action as AuditLogAction,
        actorType: entry.actorType,
        actorId: entry.actorId ?? null,
        traceId: entry.traceId ?? null,
        payloadJson: entry.payloadJson ?? undefined,
      },
    });
    return row.id;
  },

  async getById(id: string): Promise<AuditLog | null> {
    const row = await prisma.auditLog.findUnique({
      where: { id },
    });
    return row ? toAuditLog(row) : null;
  },

  async list(filter: ListAuditLogsFilter = {}): Promise<AuditLog[]> {
    const { limit = 100, ...where } = filter;
    const rows = await prisma.auditLog.findMany({
      where: {
        ...(where.entityType && { entityType: where.entityType }),
        ...(where.entityId && { entityId: where.entityId }),
        ...(where.action && { action: where.action as AuditLogAction }),
        ...(where.actorType && { actorType: where.actorType }),
        ...(where.actorId && { actorId: where.actorId }),
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return rows.map(toAuditLog);
  },

  async listByEntity(entityType: string, entityId: string, limit = 100): Promise<AuditLog[]> {
    const rows = await prisma.auditLog.findMany({
      where: { entityType, entityId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return rows.map(toAuditLog);
  },
};
