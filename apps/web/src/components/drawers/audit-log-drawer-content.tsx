"use client";

import { DetailDrawerSection, DetailDrawerField } from "@/components/ui/detail-drawer";
import { formatDateTime } from "@/lib/formatters";
import type { AuditLog } from "@/lib/api/endpoints/auditLogs";

export interface AuditLogDrawerContentProps {
  log: AuditLog;
}

export function AuditLogDrawerContent({ log }: AuditLogDrawerContentProps) {
  const payloadStr = log.payloadJson != null ? JSON.stringify(log.payloadJson) : "";
  const payloadPreview = payloadStr ? payloadStr.slice(0, 200) + (payloadStr.length > 200 ? "…" : "") : "—";

  return (
    <>
      <DetailDrawerSection title="Event">
        <DetailDrawerField label="ID" value={log.id} mono />
        <DetailDrawerField label="Action" value={log.action} />
        <DetailDrawerField label="Entity type" value={log.entityType} />
        <DetailDrawerField label="Entity ID" value={log.entityId} mono />
      </DetailDrawerSection>
      <DetailDrawerSection title="Actor">
        <DetailDrawerField label="Actor type" value={log.actorType} />
        <DetailDrawerField label="Actor ID" value={log.actorId ?? "—"} mono />
        <DetailDrawerField label="Trace ID" value={log.traceId ?? "—"} mono />
      </DetailDrawerSection>
      <DetailDrawerSection title="Payload">
        <DetailDrawerField label="Preview" value={payloadPreview} mono />
      </DetailDrawerSection>
      <DetailDrawerSection title="Time">
        <DetailDrawerField label="Created" value={formatDateTime(log.createdAt)} />
      </DetailDrawerSection>
    </>
  );
}
