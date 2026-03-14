import type { AuditLog, CreateAuditLogEntry } from "./types.js";
import type { ListAuditLogsFilter } from "./repository.js";
import { auditLogsRepository } from "./repository.js";
import { NotFoundError } from "../../core/errors/index.js";

export const auditLogsService = {
  /** Internal use: create an audit log entry (e.g. from event handlers). */
  async createAuditLog(entry: CreateAuditLogEntry): Promise<string> {
    return auditLogsRepository.create(entry);
  },

  async getById(id: string): Promise<AuditLog> {
    const log = await auditLogsRepository.getById(id);
    if (!log) {
      throw new NotFoundError(`Audit log ${id} not found`);
    }
    return log;
  },

  async listAuditLogs(filter: ListAuditLogsFilter = {}): Promise<AuditLog[]> {
    const limit = filter.limit ?? 100;
    return auditLogsRepository.list({ ...filter, limit });
  },

  async listAuditLogsByEntity(
    entityType: string,
    entityId: string,
    limit = 100
  ): Promise<AuditLog[]> {
    return auditLogsRepository.listByEntity(entityType, entityId, limit);
  },
};
