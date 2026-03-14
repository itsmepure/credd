import { apiGet } from "../client";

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

export const auditLogsApi = {
  list: (params?: { entityType?: string; entityId?: string; action?: string; limit?: number }) => {
    const search = new URLSearchParams();
    if (params?.entityType) search.set("entityType", params.entityType);
    if (params?.entityId) search.set("entityId", params.entityId);
    if (params?.action) search.set("action", params.action);
    if (params?.limit != null) search.set("limit", String(params.limit));
    const q = search.toString();
    return apiGet<AuditLog[]>(`/api/v1/audit-logs${q ? `?${q}` : ""}`);
  },
  getById: (id: string) => apiGet<AuditLog>(`/api/v1/audit-logs/${id}`),
  listByEntity: (entityType: string, entityId: string, limit?: number) =>
    apiGet<AuditLog[]>(`/api/v1/entities/${encodeURIComponent(entityType)}/${encodeURIComponent(entityId)}/audit-logs${limit != null ? `?limit=${limit}` : ""}`),
};
