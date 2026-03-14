type StatusVariant =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral"
  | "pending";

const variantStyles: Record<StatusVariant, string> = {
  success:
    "bg-status-success/15 text-status-success border-status-success/30",
  warning:
    "bg-status-warning/15 text-status-warning border-status-warning/30",
  danger: "bg-status-danger/15 text-status-danger border-status-danger/30",
  info: "bg-status-info/15 text-status-info border-status-info/30",
  neutral:
    "bg-surface-2 text-text-secondary border-border",
  pending:
    "bg-status-warning/10 text-status-warning border-status-warning/20",
};

export interface StatusBadgeProps {
  children: string;
  variant?: StatusVariant;
}

export function StatusBadge({ children, variant = "neutral" }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${variantStyles[variant]}`}
    >
      {children}
    </span>
  );
}
