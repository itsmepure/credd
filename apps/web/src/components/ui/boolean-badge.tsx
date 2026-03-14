export interface BooleanBadgeProps {
  value: boolean;
  onLabel?: string;
  offLabel?: string;
}

export function BooleanBadge({
  value,
  onLabel = "On",
  offLabel = "Off",
}: BooleanBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${
        value
          ? "border-status-success/30 bg-status-success/15 text-status-success"
          : "border-border bg-surface-2 text-text-muted"
      }`}
    >
      {value ? onLabel : offLabel}
    </span>
  );
}
