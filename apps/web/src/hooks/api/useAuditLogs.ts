"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/queryClient";
import { auditLogsApi } from "@/lib/api/endpoints/auditLogs";

export function useAuditLogs(params?: {
  entityType?: string;
  entityId?: string;
  action?: string;
  limit?: number;
}) {
  return useQuery({
    queryKey: queryKeys.auditLogs.all(params),
    queryFn: () => auditLogsApi.list(params),
  });
}

export function useAuditLog(id: string | null) {
  return useQuery({
    queryKey: queryKeys.auditLogs.detail(id ?? ""),
    queryFn: () => auditLogsApi.getById(id!),
    enabled: !!id,
  });
}

export function useAuditLogsByEntity(entityType: string | null, entityId: string | null, limit?: number) {
  return useQuery({
    queryKey: queryKeys.auditLogs.byEntity(entityType ?? "", entityId ?? ""),
    queryFn: () => auditLogsApi.listByEntity(entityType!, entityId!, limit),
    enabled: !!entityType && !!entityId,
  });
}
