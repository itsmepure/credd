import { StatusBadge } from "./status-badge";

export type HealthStatus = "operational" | "healthy" | "stable" | "attention";

const statusVariant: Record<HealthStatus, "success" | "info" | "warning" | "neutral"> = {
  operational: "success",
  healthy: "success",
  stable: "info",
  attention: "warning",
};

export interface HealthStatusItem {
  name: string;
  status: HealthStatus;
}

export interface HealthStatusCardProps {
  items: HealthStatusItem[];
}

export function HealthStatusCard({ items }: HealthStatusCardProps) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li
          key={item.name}
          className="flex items-center justify-between rounded-lg border border-border bg-surface-2/30 px-3 py-2.5 transition-colors hover:border-border-subtle"
        >
          <span className="text-sm text-text-secondary">{item.name}</span>
          <StatusBadge variant={statusVariant[item.status]}>
            {item.status.replace("_", " ")}
          </StatusBadge>
        </li>
      ))}
    </ul>
  );
}
